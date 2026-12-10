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
 * 1: `ready`, `init`, `token`, `tokenExpired`, `navigate` to built-in apps, `location`.
 */
export const DASHBOARD_PROTOCOL_VERSION = 1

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

type AppMessage =
  | { type: "ready"; version: number }
  | { type: "tokenExpired" }
  | { type: "navigate"; app: TokenProviderClAppSlug; resourceId?: string }
  /** Path of the app's own URL (`pathname + search + hash`). */
  | { type: "location"; path: string }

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

type Listener = (message: DashboardToAppMessage, origin: string) => void

let isStarted = false
let lastInit: { message: DashboardToAppMessage; origin: string } | null = null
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

function onMessage(event: MessageEvent): void {
  if (event.source !== window.parent) return
  const message = parseDashboardMessage(event.data)
  // `devMode` is not known here: the TokenProvider checks the origin again with it
  if (message == null || !isDashboardOrigin(event.origin, { devMode: true }))
    return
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
  if (m.channel !== DASHBOARD_CHANNEL || typeof m.accessToken !== "string")
    return null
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
  listeners.clear()
}
