import { getShipmentPurchaseStatus } from "./tracking"

describe("getShipmentPurchaseStatus", () => {
  test("is idle when no purchase has started", () => {
    expect(getShipmentPurchaseStatus({})).toBe("idle")
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: null,
        purchase_completed_at: null,
        purchase_failed_at: null,
      }),
    ).toBe("idle")
  })

  test("is purchasing while the outcome has not arrived", () => {
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: "2026-12-14T10:00:00.000Z",
      }),
    ).toBe("purchasing")
  })

  test("is purchased once completed", () => {
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: "2026-12-14T10:00:00.000Z",
        purchase_completed_at: "2026-12-14T10:00:05.000Z",
      }),
    ).toBe("purchased")
  })

  test("is failed once failed", () => {
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: "2026-12-14T10:00:00.000Z",
        purchase_failed_at: "2026-12-14T10:00:05.000Z",
      }),
    ).toBe("failed")
  })

  test("is purchasing again when a failed purchase is retried", () => {
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: "2026-12-14T10:05:00.000Z",
        purchase_failed_at: "2026-12-14T10:00:05.000Z",
      }),
    ).toBe("purchasing")
  })

  test("is purchased when a retry completes after an earlier failure", () => {
    expect(
      getShipmentPurchaseStatus({
        purchase_started_at: "2026-12-14T10:05:00.000Z",
        purchase_completed_at: "2026-12-14T10:05:04.000Z",
        purchase_failed_at: "2026-12-14T10:00:05.000Z",
      }),
    ).toBe("purchased")
  })
})
