import type { TokenProviderClAppSlug } from "./types"

/**
 * `postMessage` channel between an app shown inside the Dashboard (in an iframe) and the Dashboard.
 *
 * The app says `ready` as soon as its bundle runs; the Dashboard answers with `init` (token + its own URL) and later
 * with `token` when the app asks for a new one (`tokenExpired`). The app reports its URL (`location`) and asks the
 * Dashboard to open other apps (`navigate`), since it cannot move the Dashboard itself.
 */
export const DASHBOARD_CHANNEL = "commercelayer-dashboard"

/**
 * Version of these messages (not of App Elements), agreed once per session: `ready` carries the highest one the app
 * speaks, `init` the one the Dashboard picked (the lower of the two maxima). New optional fields keep it; new message
 * types or changed meanings raise it.
 *
 * 1: `ready`, `init`, `token`, `tokenExpired`, `navigate` to built-in apps, `location`, `layout`, `overlay`.
 */
export const DASHBOARD_PROTOCOL_VERSION = 1

/** Space, in CSS pixels, that the Dashboard's header and sidebar take on each side of the frame. */
export type DashboardInsets = {
  top: number
  right: number
  bottom: number
  left: number
}

export type DashboardToAppMessage =
  | {
      channel: typeof DASHBOARD_CHANNEL
      type: "init"
      /** The protocol version for this session. */
      version: number
      accessToken: string
      mode: "test" | "live"
      /** Same shape as `settings.dashboardUrl`: `https://dashboard.commercelayer.io/{mode}/{orgSlug}` */
      dashboardUrl: string
    }
  | { channel: typeof DASHBOARD_CHANNEL; type: "token"; accessToken: string }
  /**
   * Sent after `init` and whenever the Dashboard's layout changes. The frame covers the whole window: the app keeps
   * its content clear of the Dashboard's header and sidebar, and its drawers and modals go over them.
   */
  | ({ channel: typeof DASHBOARD_CHANNEL; type: "layout" } & DashboardInsets)

type AppMessage =
  | { type: "ready"; version: number }
  | { type: "tokenExpired" }
  | { type: "navigate"; app: TokenProviderClAppSlug; resourceId?: string }
  /** Path of the app's own URL (`pathname + search + hash`). */
  | { type: "location"; path: string }
  /** A drawer or a modal opened (`true`) or the last one closed (`false`). */
  | { type: "overlay"; open: boolean }

export type AppToDashboardMessage = AppMessage & {
  channel: typeof DASHBOARD_CHANNEL
}

const dashboardOrigins = [
  /^https:\/\/dashboard\.commercelayer\.(io|co|app)$/,
  /^https:\/\/dashboard\.stg\d*\.commercelayer\.(co|app)$/,
  // the dashboard's pull request previews (`/dashboard-react/pr-<n>-<env>/`)
  /^https:\/\/dashboard\.preview\.commercelayer\.app$/,
]

/** Dev hosts: anyone can own a `*.ts.net` name, so they are trusted only in `devMode`. */
const devOrigins = [
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  /^https?:\/\/[a-z0-9.-]+\.(ts\.net|commercelayer\.dev)(:\d+)?$/,
]

export function isDashboardOrigin(
  origin: string,
  { devMode }: { devMode: boolean },
): boolean {
  return [...dashboardOrigins, ...(devMode ? devOrigins : [])].some((re) =>
    re.test(origin),
  )
}

export function isFramed(): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.parent !== window
  } catch {
    return true
  }
}

/** `layout` is applied here, the listeners get the rest. */
type ListenedMessage = Exclude<DashboardToAppMessage, { type: "layout" }>
type Listener = (message: ListenedMessage, origin: string) => void

let isStarted = false
let lastInit: { message: ListenedMessage; origin: string } | null = null
let connection: {
  origin: string
  dashboardUrl: string
  version: number
} | null = null
const listeners = new Set<Listener>()

/**
 * Says `ready` to the Dashboard and starts listening to it. Only inside an iframe, and only once.
 * It runs as early as possible (`createApp`): the Dashboard offers the app in a new tab when no `ready` arrives in
 * time.
 */
export function startDashboardChannel(): void {
  if (isStarted || !isFramed()) return
  isStarted = true

  window.addEventListener("message", onMessage)
  for (const type of historyEvents) window.addEventListener(type, postLocation)

  // carries nothing but the version: the parent's origin is unknown until `init` (the frame gets no referrer)
  window.parent.postMessage(
    {
      channel: DASHBOARD_CHANNEL,
      type: "ready",
      version: DASHBOARD_PROTOCOL_VERSION,
    },
    "*",
  )
}

/** Listen to messages from the Dashboard. An `init` received before subscribing is replayed. */
export function onDashboardMessage(listener: Listener): () => void {
  listeners.add(listener)
  if (lastInit != null) listener(lastInit.message, lastInit.origin)
  return () => {
    listeners.delete(listener)
  }
}

/** Accept the Dashboard that sent `init`: from now on, messages go to that origin only. */
export function connectToDashboard(conn: {
  origin: string
  dashboardUrl: string
  version: number
}): void {
  connection = conn
  postLocation()
  if (isOverlayOpen) postOverlay(true)
  if (lastLayout?.origin === conn.origin) applyLayout(lastLayout.message)
}

/** The Dashboard the app is embedded in, once `init` has been accepted. */
export function getDashboardConnection(): typeof connection {
  return connection
}

/** Returns `false` when the app is not embedded in the Dashboard. */
export function postToDashboard(message: AppMessage): boolean {
  if (connection == null) return false
  window.parent.postMessage(
    { channel: DASHBOARD_CHANNEL, ...message },
    connection.origin,
  )
  return true
}

let isOverlayOpen = false
// it can arrive right after `init`, before the TokenProvider accepted it: applied on `connectToDashboard` then
let lastLayout: { message: DashboardInsets; origin: string } | null = null
// the insets the body is padded by: set only inside the Dashboard
let appliedLayout: DashboardInsets | null = null

/**
 * Tells the Dashboard that something covers the page (`Overlay`, `Modal`), so it raises the frame over its header
 * and sidebar: the backdrop then dims the whole window, as in the Dashboard's own apps. Called by the body scroll
 * lock, on the first one opening and on the last one closing.
 */
export function setDashboardOverlay(open: boolean): void {
  isOverlayOpen = open
  postOverlay(open)
  if (open) {
    clipToContent()
    return
  }
  // the Dashboard lowers the frame a few frames after this message: until the page scrolls again, the clip still fits
  // and keeps the page off its header in the meantime
  window.addEventListener("scroll", clipToContent, {
    once: true,
    passive: true,
  })
}

function postOverlay(open: boolean): void {
  postToDashboard({ type: "overlay", open })
}

/**
 * The frame covers the whole window, under the Dashboard's header and sidebar: the body keeps clear of them and stays
 * transparent, so they show through around it. Fixed elements (drawers, modals, their backdrops) still cover the
 * whole window.
 */
function applyLayout(layout: DashboardInsets): void {
  const { top, right, bottom, left } = layout
  appliedLayout = layout
  document.body.style.padding = `${top}px ${right}px ${bottom}px ${left}px`
  // the height left for the content: what `Container` fills instead of `100vh`, which would scroll by the insets
  document.documentElement.style.setProperty(
    "--dashboard-content-height",
    `calc(100vh - ${top + bottom}px)`,
  )
  clipToContent()
}

/**
 * While the frame is raised over the header and sidebar (`setDashboardOverlay`), whatever the page scrolled under them
 * would show over them: the body is clipped to the content area, so they stay visible behind the backdrop. Drawers
 * and modals are in the browser's top layer, which the body's clip does not reach. The page cannot scroll meanwhile
 * (the body scroll lock), so the clip, in the body's own coordinates, holds until the page scrolls or the layout changes.
 */
function clipToContent(): void {
  if (appliedLayout == null) return
  if (!isOverlayOpen) {
    document.body.style.removeProperty("clip-path")
    return
  }
  const { top, right, bottom, left } = appliedLayout
  const body = document.body.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const x1 = left - body.left
  const y1 = top - body.top
  const x2 = clientWidth - right - body.left
  const y2 = clientHeight - bottom - body.top
  document.body.style.setProperty(
    "clip-path",
    `polygon(${x1}px ${y1}px, ${x2}px ${y1}px, ${x2}px ${y2}px, ${x1}px ${y2}px)`,
  )
}

function onMessage(event: MessageEvent): void {
  if (event.source !== window.parent) return
  const message = parseDashboardMessage(event.data)
  // `devMode` is not known here: the TokenProvider checks the origin again with it
  if (message == null || !isDashboardOrigin(event.origin, { devMode: true }))
    return
  if (message.type === "layout") {
    lastLayout = { message, origin: event.origin }
    // only from the Dashboard the TokenProvider accepted
    if (connection?.origin === event.origin) applyLayout(message)
    return
  }
  if (message.type === "init") lastInit = { message, origin: event.origin }
  for (const listener of listeners) listener(message, event.origin)
}

// events wouter (a dependency of app-elements) fires on every history change
const historyEvents = ["popstate", "pushState", "replaceState", "hashchange"]

function postLocation(): void {
  const { pathname, search, hash } = window.location
  postToDashboard({ type: "location", path: `${pathname}${search}${hash}` })
}

function parseDashboardMessage(data: unknown): DashboardToAppMessage | null {
  if (typeof data !== "object" || data == null) return null
  const m = data as Record<string, unknown>
  if (m.channel !== DASHBOARD_CHANNEL) return null
  if (m.type === "layout")
    return (["top", "right", "bottom", "left"] as const).every(
      (side) => Number.isFinite(m[side]) && (m[side] as number) >= 0,
    )
      ? (m as DashboardToAppMessage)
      : null
  if (typeof m.accessToken !== "string") return null
  if (m.type === "token") return m as DashboardToAppMessage
  // a version this app doesn't speak: ignored, the Dashboard then offers a new tab
  if (
    m.type === "init" &&
    Number.isInteger(m.version) &&
    (m.version as number) >= 1 &&
    (m.version as number) <= DASHBOARD_PROTOCOL_VERSION &&
    (m.mode === "test" || m.mode === "live") &&
    typeof m.dashboardUrl === "string"
  )
    return m as DashboardToAppMessage
  return null
}

/** Test only: forget the state of the module. */
export function resetDashboardChannel(): void {
  window.removeEventListener("message", onMessage)
  for (const type of historyEvents)
    window.removeEventListener(type, postLocation)
  isStarted = false
  lastInit = null
  connection = null
  isOverlayOpen = false
  lastLayout = null
  appliedLayout = null
  listeners.clear()
  window.removeEventListener("scroll", clipToContent)
  document.body.style.padding = ""
  document.body.style.removeProperty("clip-path")
  document.documentElement.style.removeProperty("--dashboard-content-height")
}
