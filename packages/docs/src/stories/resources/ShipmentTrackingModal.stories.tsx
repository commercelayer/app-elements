import type { Meta, StoryFn } from "@storybook/react-vite"
import { type JSX, useState } from "react"
import { Button } from "#ui/atoms/Button"
import {
  parcelWithTracking3,
  shipmentWithMultipleParcelsMultipleTrackings,
  shipmentWithSingleParcelSingleTracking,
} from "#ui/resources/ResourceShipmentParcels.mocks"
import { ShipmentTrackingModal } from "#ui/resources/ShipmentTrackingModal"

const setup: Meta = {
  title: "Resources/ShipmentTrackingModal",
  component: ShipmentTrackingModal,
  parameters: {
    layout: "padded",
  },
}
export default setup

const Template: StoryFn<typeof ShipmentTrackingModal> = (args): JSX.Element => {
  const [show, setShow] = useState(true)
  return (
    <>
      <Button
        onClick={() => {
          setShow(true)
        }}
      >
        Track
      </Button>
      <ShipmentTrackingModal
        {...args}
        show={show}
        onClose={() => {
          setShow(false)
        }}
      />
    </>
  )
}

/**
 * One tracking number for the whole shipment: no parcel menu in the header.
 */
export const SingleTracking = Template.bind({})
SingleTracking.args = {
  shipment: shipmentWithSingleParcelSingleTracking,
}

/**
 * One tracking number per parcel: a menu in the header switches between them.
 * `parcelId` picks the parcel shown on opening, such as the one whose card
 * holds the Track button.
 */
export const PerParcelTracking = Template.bind({})
PerParcelTracking.args = {
  shipment: shipmentWithMultipleParcelsMultipleTrackings,
  parcelId: parcelWithTracking3.id,
}

/**
 * Once the shipment is delivered, its delivery date replaces the estimate.
 */
export const Delivered = Template.bind({})
Delivered.args = {
  shipment: {
    ...shipmentWithSingleParcelSingleTracking,
    status: "delivered",
    delivered_at: "2023-06-28T13:17:18Z",
  },
}
