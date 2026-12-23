import type { Meta, StoryFn } from "@storybook/react-vite"
import { DescriptionList } from "#ui/atoms/DescriptionList"

const meta: Meta<typeof DescriptionList> = {
  title: "Atoms/DescriptionList",
  component: DescriptionList,
  parameters: {
    layout: "padded",
  },
}

export default meta

const Template: StoryFn<typeof DescriptionList> = (args) => (
  <DescriptionList {...args} />
)

export const Default = Template.bind({})
Default.args = {
  items: [
    { label: "Items", value: "4 items" },
    { label: "Weight", value: "1.2 kg" },
    { label: "Dimensions", value: "30 × 20 × 10 cm" },
    { label: "Created", value: "Dec 8, 02:07" },
  ],
}

/**
 * An empty value shows a light dash, so lists of the same kind always show the
 * same fields and can be compared at a glance.
 */
export const EmptyValues = Template.bind({})
EmptyValues.args = {
  items: [
    { label: "Contents", value: "Merchandise" },
    { label: "If undeliverable", value: "Return to sender" },
    { label: "Special treatment", value: "None" },
    { label: "EEL/PFC", value: null },
    { label: "Customs signer", value: "" },
    { label: "Certified", value: "No" },
  ],
}

/**
 * A `null` item leaves its cell empty, so the next item keeps its column.
 */
export const MissingItems = Template.bind({})
MissingItems.args = {
  items: [
    { label: "Origin", value: "Florence Warehouse" },
    null,
    null,
    { label: "Tracking number", value: "1Z999AA10123456784" },
  ],
}
