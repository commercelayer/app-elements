import type { Meta, StoryObj } from "@storybook/react-vite"
import { ResourceStatusBadge } from "#ui/resources/ResourceStatusBadge"

/**
 * A resource's display status as a badge. Pass the status the dictionaries
 * return (`getOrderDisplayStatus`, `getShipmentDisplayStatus`, …): the colour
 * maps to the badge variant, so a status looks the same in every table, row
 * and page title.
 */
const meta: Meta<typeof ResourceStatusBadge> = {
  title: "Resources/ResourceStatusBadge",
  component: ResourceStatusBadge,
  parameters: {
    layout: "padded",
  },
}

export default meta
type Story = StoryObj<typeof ResourceStatusBadge>

export const Default: Story = {
  args: {
    status: { label: "Approved", icon: "check", color: "orange" },
  },
}

/** Each colour a display status can carry, and the badge it becomes. */
export const Colors: Story = {
  render: () => (
    <div className="flex gap-2">
      <ResourceStatusBadge
        status={{ label: "Fulfilled", icon: "check", color: "green" }}
      />
      <ResourceStatusBadge
        status={{
          label: "Awaiting approval",
          icon: "arrowDown",
          color: "orange",
        }}
      />
      <ResourceStatusBadge
        status={{ label: "Rejected", icon: "x", color: "red" }}
      />
      <ResourceStatusBadge
        status={{ label: "Shipped", icon: "truck", color: "teal" }}
      />
      <ResourceStatusBadge
        status={{ label: "Cancelled", icon: "x", color: "gray" }}
      />
    </div>
  ),
}

/** Inside a `SkeletonTemplate`, it renders as a skeleton while loading. */
export const Loading: Story = {
  args: {
    ...Default.args,
    isLoading: true,
  },
}
