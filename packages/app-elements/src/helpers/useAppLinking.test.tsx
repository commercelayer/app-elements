import { renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { Router } from "wouter"
import { MockTokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { useAppLinking } from "./useAppLinking"

const wrapper = ({ children }: { children: ReactNode }) => (
  <MockTokenProvider
    kind="integration"
    appSlug="elements"
    devMode
    isInDashboard
  >
    <Router base="/elements">{children}</Router>
  </MockTokenProvider>
)

describe("useAppLinking", () => {
  it("links to a resource of another app", () => {
    const { result } = renderHook(() => useAppLinking(), { wrapper })

    expect(
      result.current.navigateTo({ app: "orders", resourceId: "abc" })?.href,
    ).toBe("/orders/list/abc")
  })

  it("links to the list when there is no resource id", () => {
    const { result } = renderHook(() => useAppLinking(), { wrapper })

    expect(result.current.navigateTo({ app: "orders" })?.href).toBe(
      "/orders/list",
    )
  })

  it("gives no link to a placeholder resource", () => {
    const { result } = renderHook(() => useAppLinking(), { wrapper })

    expect(
      result.current.navigateTo({ app: "orders", resourceId: "fake-0.123" }),
    ).toBeNull()
  })
})
