import { act, render, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { Router } from "wouter"
import { useAppLinking } from "#helpers/useAppLinking"
import { lockBodyScroll, unlockBodyScroll } from "#ui/internals/bodyScrollLock"
import {
  connectToDashboard,
  DASHBOARD_CHANNEL,
  DASHBOARD_PROTOCOL_VERSION,
  isDashboardOrigin,
  resetDashboardChannel,
  startDashboardChannel,
} from "./dashboardChannel"
import { savePersistentJWT } from "./storage"
import {
  AuthContext,
  TokenProvider,
  type TokenProviderValue,
} from "./TokenProvider"

// kind `integration`, org `giuseppe`, test mode, expires 2023-02-06T11:53:19Z
const token =
  "eyJhbGciOiJIUzUxMiJ9.eyJvcmdhbml6YXRpb24iOnsiaWQiOiJrUk1lakZXalpSIiwic2x1ZyI6ImdpdXNlcHBlIiwiZW50ZXJwcmlzZSI6ZmFsc2V9LCJhcHBsaWNhdGlvbiI6eyJpZCI6IkFwUGtaaWxWQk0iLCJraW5kIjoiaW50ZWdyYXRpb24iLCJwdWJsaWMiOmZhbHNlfSwidGVzdCI6dHJ1ZSwiZXhwIjoxNjc1Njg0Mzk5LCJyYW5kIjowLjg1ODA5MzgzOTA3OTQ1OTYsImlzcyI6Imh0dHBzOi8vYXV0aC5jb21tZXJjZWxheWVyLmlvIn0.fake-signature-test"
const dashboard = "https://dashboard.commercelayer.io"
const dashboardUrl = `${dashboard}/test/giuseppe`

const parent = { postMessage: vi.fn() }

function frame(): void {
  Object.defineProperty(window, "parent", {
    value: parent,
    configurable: true,
  })
}

function sendFromDashboard(data: object, origin = dashboard): void {
  const event = new MessageEvent("message", {
    data: { channel: DASHBOARD_CHANNEL, ...data },
    origin,
  })
  Object.defineProperty(event, "source", { value: parent })
  act(() => {
    window.dispatchEvent(event)
  })
}

const init = {
  type: "init",
  version: 1,
  accessToken: token,
  mode: "test",
  dashboardUrl,
}

const sent = (): unknown[][] => parent.postMessage.mock.calls

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }).setSystemTime(
    new Date("2023-02-06T10:00:00.000Z"),
  )
  localStorage.clear()
  parent.postMessage.mockClear()
  resetDashboardChannel()
  frame()
})

afterEach(() => {
  vi.restoreAllMocks()
  resetDashboardChannel()
  Object.defineProperty(window, "parent", { value: window, configurable: true })
  vi.useRealTimers()
})

describe("isDashboardOrigin", () => {
  test.each([
    "https://dashboard.commercelayer.io",
    "https://dashboard.commercelayer.co",
    "https://dashboard.commercelayer.app",
    "https://dashboard.stg1.commercelayer.co",
    "https://dashboard.stg3.commercelayer.co",
    "https://dashboard.stg.commercelayer.app",
    "https://dashboard.preview.commercelayer.app",
  ])("accepts %s", (origin) => {
    expect(isDashboardOrigin(origin, { devMode: false })).toBe(true)
  })

  test.each([
    "http://dashboard.commercelayer.io",
    "https://dashboard.commercelayer.io.evil.com",
    "https://evil-dashboard.commercelayer.io",
    "https://evil.dashboard.preview.commercelayer.app",
    "https://evil.com",
  ])("rejects %s", (origin) => {
    expect(isDashboardOrigin(origin, { devMode: true })).toBe(false)
  })

  test.each([
    "http://localhost:5181",
    "https://my-mac.tail1234.ts.net",
    "https://matte.commercelayer.dev",
  ])("accepts dev host %s only in devMode", (origin) => {
    expect(isDashboardOrigin(origin, { devMode: false })).toBe(false)
    expect(isDashboardOrigin(origin, { devMode: true })).toBe(true)
  })
})

describe("startDashboardChannel", () => {
  test("says ready to any origin, once", () => {
    startDashboardChannel()
    startDashboardChannel()
    expect(sent()).toEqual([
      [
        {
          channel: DASHBOARD_CHANNEL,
          type: "ready",
          version: DASHBOARD_PROTOCOL_VERSION,
        },
        "*",
      ],
    ])
  })

  test("does nothing outside an iframe", () => {
    Object.defineProperty(window, "parent", {
      value: window,
      configurable: true,
    })
    const postMessage = vi.spyOn(window, "postMessage")
    startDashboardChannel()
    expect(postMessage).not.toHaveBeenCalled()
  })
})

function renderEmbedded(): ReturnType<typeof render> {
  return render(
    <TokenProvider
      kind="integration"
      appSlug="payments"
      devMode={false}
      loadingElement={<div>Loading...</div>}
    >
      {({ settings, emitInvalidAuth }) => (
        <div>
          <p>embedded: {String(settings.isEmbedded)}</p>
          <p>inDashboard: {String(settings.isInDashboard)}</p>
          <p>url: {settings.dashboardUrl}</p>
          <button
            type="button"
            onClick={() => {
              emitInvalidAuth("401")
            }}
          >
            expire
          </button>
        </div>
      )}
    </TokenProvider>,
  )
}

describe("TokenProvider in the Dashboard's iframe", () => {
  test("waits for init, ignoring a saved token and messages from other origins", async () => {
    savePersistentJWT({
      appSlug: "payments",
      jwt: token,
      itemType: "accessToken",
    })
    const { getByText, queryByText } = renderEmbedded()

    sendFromDashboard(init, "https://evil.com")
    sendFromDashboard(init, "http://localhost:5181") // dev host, not in devMode
    sendFromDashboard({ ...init, dashboardUrl: "https://evil.com/test/x" })
    // a protocol version this app doesn't speak, or none
    sendFromDashboard({ ...init, version: DASHBOARD_PROTOCOL_VERSION + 1 })
    sendFromDashboard({ ...init, version: undefined })
    // long enough for a saved token to be validated, were it used
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200))
    })
    expect(getByText("Loading...")).toBeVisible()
    expect(queryByText(/embedded:/)).toBeNull()

    sendFromDashboard(init)
    await waitFor(() => {
      expect(getByText("embedded: true")).toBeVisible()
    })
    expect(getByText("inDashboard: true")).toBeVisible()
    expect(getByText(`url: ${dashboardUrl}`)).toBeVisible()
    expect(sent()).toContainEqual([
      { channel: DASHBOARD_CHANNEL, type: "location", path: "/" },
      dashboard,
    ])
  })

  test("asks the Dashboard for a new token instead of failing, twice at most", async () => {
    const { getByText } = renderEmbedded()
    sendFromDashboard(init)
    await waitFor(() => {
      expect(getByText("embedded: true")).toBeVisible()
    })
    const expired = [
      { channel: DASHBOARD_CHANNEL, type: "tokenExpired" },
      dashboard,
    ]
    const askedTimes = (): number =>
      sent().filter((c) => JSON.stringify(c) === JSON.stringify(expired)).length

    getByText("expire").click()
    getByText("expire").click() // already pending: not asked again
    expect(askedTimes()).toBe(1)
    expect(getByText("embedded: true")).toBeVisible()

    // the new one is rejected too (here: expired)
    vi.setSystemTime(new Date("2023-02-10T10:00:00.000Z"))
    sendFromDashboard({ type: "token", accessToken: `${token}-2` })
    await waitFor(() => {
      expect(askedTimes()).toBe(2)
    })
    sendFromDashboard({ type: "token", accessToken: `${token}-3` })
    await waitFor(() => {
      expect(getByText("Invalid token")).toBeVisible()
    })
    expect(askedTimes()).toBe(2)
  })

  test("falls back to the usual token sources when the Dashboard stays silent", async () => {
    const { getByText } = renderEmbedded()
    await waitFor(
      () => {
        expect(getByText("Invalid token")).toBeVisible()
      },
      { timeout: 4000 },
    )
  })
})

describe("useAppLinking in the Dashboard's iframe", () => {
  test("links to the Dashboard URL and asks the Dashboard to navigate", () => {
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    const value = {
      settings: {
        isEmbedded: true,
        isInDashboard: true,
        dashboardUrl,
        appSlug: "payments",
      },
    } as unknown as TokenProviderValue
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <AuthContext.Provider value={value}>
        <Router>{children}</Router>
      </AuthContext.Provider>
    )
    const { result } = renderHook(() => useAppLinking(), { wrapper })

    const link = result.current.navigateTo({ app: "orders", resourceId: "abc" })
    expect(link?.href).toBe(`${dashboardUrl}/apps/orders/list/abc`)

    const preventDefault = vi.fn()
    link?.onClick({ preventDefault } as any)
    expect(preventDefault).toHaveBeenCalled()
    expect(sent()).toContainEqual([
      {
        channel: DASHBOARD_CHANNEL,
        type: "navigate",
        app: "orders",
        resourceId: "abc",
      },
      dashboard,
    ])

    parent.postMessage.mockClear()
    link?.onClick({ preventDefault, metaKey: true } as any) // new tab: left to the browser
    expect(sent()).toEqual([])
  })
})

describe("layout and overlay", () => {
  const layout = { type: "layout", top: 65, right: 0, bottom: 0, left: 220 }

  beforeEach(() => {
    frame()
    startDashboardChannel()
  })

  test("pads the body by the insets of the Dashboard it is connected to", () => {
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    sendFromDashboard(layout, "https://evil.example.com")
    sendFromDashboard({ ...layout, top: -1 })
    expect(document.body.style.padding).toBe("")

    sendFromDashboard(layout)
    expect(document.body.style.padding).toBe("65px 0px 0px 220px")
    expect(
      document.documentElement.style.getPropertyValue(
        "--dashboard-content-height",
      ),
    ).toBe("calc(100vh - 65px)")
  })

  test("applies a layout sent before the connection, once connected", () => {
    sendFromDashboard(layout) // right after `init`, before the TokenProvider accepted it
    expect(document.body.style.padding).toBe("")
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    expect(document.body.style.padding).toBe("65px 0px 0px 220px")
  })

  test("reports the first overlay opening and the last one closing", () => {
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    parent.postMessage.mockClear()
    const overlay = (open: boolean): unknown[] => [
      { channel: DASHBOARD_CHANNEL, type: "overlay", open },
      dashboard,
    ]

    lockBodyScroll()
    lockBodyScroll() // a modal inside the drawer
    unlockBodyScroll()
    expect(sent()).toEqual([overlay(true)])

    unlockBodyScroll()
    expect(sent()).toEqual([overlay(true), overlay(false)])
  })

  test("hides the page under the header and sidebar while an overlay is open", () => {
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    sendFromDashboard(layout)
    // the page scrolled by 300px: its body starts above the window
    vi.spyOn(document.body, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, -300, 1024, 2000),
    )
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
      1024,
    )
    vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(
      768,
    )
    expect(document.body.style.getPropertyValue("clip-path")).toBe("")

    lockBodyScroll()
    expect(document.body.style.getPropertyValue("clip-path")).toBe(
      "polygon(220px 365px, 1024px 365px, 1024px 1068px, 220px 1068px)",
    )

    // the Dashboard lowers the frame later: the clip stays until the page scrolls
    unlockBodyScroll()
    expect(document.body.style.getPropertyValue("clip-path")).not.toBe("")
    window.dispatchEvent(new Event("scroll"))
    expect(document.body.style.getPropertyValue("clip-path")).toBe("")
  })

  test("leaves the page alone outside the Dashboard", () => {
    lockBodyScroll()
    expect(document.body.style.getPropertyValue("clip-path")).toBe("")
    unlockBodyScroll()
  })

  test("reports an overlay already open when it connects", () => {
    lockBodyScroll()
    connectToDashboard({ origin: dashboard, dashboardUrl, version: 1 })
    expect(sent()).toContainEqual([
      { channel: DASHBOARD_CHANNEL, type: "overlay", open: true },
      dashboard,
    ])
    unlockBodyScroll()
  })
})
