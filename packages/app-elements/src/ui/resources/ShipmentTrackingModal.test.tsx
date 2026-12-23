import { render, within } from "@testing-library/react"
import {
  parcelWithTracking3,
  shipmentWithMultipleParcelsMultipleTrackings,
  shipmentWithMultipleParcelsSingleTracking,
  shipmentWithSingleParcelSingleTracking,
} from "./ResourceShipmentParcels.mocks"
import {
  getTrackableParcels,
  ShipmentTrackingModal,
} from "./ShipmentTrackingModal"

function getDetail(label: string): HTMLElement {
  const dialog = document.body.querySelector("dialog") as HTMLElement
  return within(dialog).getByText(label).nextElementSibling as HTMLElement
}

describe("getTrackableParcels", () => {
  test("returns only the parcels with a tracking number", () => {
    expect(
      getTrackableParcels(shipmentWithMultipleParcelsSingleTracking).map(
        (parcel) => parcel.id,
      ),
    ).toEqual(["parcel-with-tracking-1"])
    expect(
      getTrackableParcels(shipmentWithMultipleParcelsMultipleTrackings),
    ).toHaveLength(2)
  })
})

describe("ShipmentTrackingModal", () => {
  test("shows the details of the only tracked parcel, with no parcel menu", () => {
    const { queryByRole } = render(
      <ShipmentTrackingModal
        shipment={shipmentWithSingleParcelSingleTracking}
        show
        onClose={() => {}}
      />,
    )

    expect(
      getDetail("common.tracking_details.tracking_number"),
    ).toHaveTextContent(
      shipmentWithSingleParcelSingleTracking.parcels?.[0]?.tracking_number ??
        "",
    )
    expect(getDetail("common.tracking_details.carrier")).toHaveTextContent(
      "DHLExpress ·",
    )
    expect(
      queryByRole("button", { name: /resources\.parcels\.name/ }),
    ).toBeNull()
  })

  test("opens on the requested parcel and lists the activity by day", () => {
    const { getByRole, getAllByTestId } = render(
      <ShipmentTrackingModal
        shipment={shipmentWithMultipleParcelsMultipleTrackings}
        parcelId={parcelWithTracking3.id}
        show
        onClose={() => {}}
      />,
    )

    expect(
      getDetail("common.tracking_details.tracking_number"),
    ).toHaveTextContent(parcelWithTracking3.tracking_number ?? "")
    expect(
      getByRole("button", { name: /resources\.parcels\.name: .* #2/ }),
    ).toBeVisible()
    expect(getAllByTestId("tracking-activity-day").length).toBeGreaterThan(0)
  })

  test("says when the carrier has reported no activity yet", () => {
    const { getByText } = render(
      <ShipmentTrackingModal
        shipment={{
          ...shipmentWithSingleParcelSingleTracking,
          parcels: shipmentWithSingleParcelSingleTracking.parcels?.map(
            (parcel) => ({ ...parcel, tracking_details: [] }),
          ),
        }}
        show
        onClose={() => {}}
      />,
    )

    expect(getByText("common.tracking_details.no_activity")).toBeVisible()
  })

  test("shows the delivery date once the shipment is delivered", () => {
    render(
      <ShipmentTrackingModal
        shipment={{
          ...shipmentWithSingleParcelSingleTracking,
          status: "delivered",
          delivered_at: "2023-06-28T13:17:18Z",
        }}
        show
        onClose={() => {}}
      />,
    )

    expect(getDetail("common.tracking_details.delivered_on")).toHaveTextContent(
      "Jun 28, 2023",
    )
  })
})
