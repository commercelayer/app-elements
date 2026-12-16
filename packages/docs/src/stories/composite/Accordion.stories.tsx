import type { Meta, StoryFn } from "@storybook/react-vite"
import { Badge } from "#ui/atoms/Badge"
import { Button } from "#ui/atoms/Button"
import { Text } from "#ui/atoms/Text"
import { Accordion } from "#ui/composite/Accordion"
import { Dropdown, DropdownItem } from "#ui/composite/Dropdown"

const setup: Meta<typeof Accordion> = {
  title: "Composite/Accordion",
  component: Accordion,
  parameters: {
    layout: "padded",
  },
}
export default setup

// the header sits inside a `<button>`: spans only, no interactive elements
const Header = ({
  number,
  status,
}: {
  number: string
  status: string
}): React.JSX.Element => (
  <span className="block">
    <span className="flex items-center gap-2">
      <Text weight="semibold">Shipment #{number}</Text>
      <Badge variant="secondary">{status}</Badge>
    </span>
    <Text size="small" variant="info" className="block">
      May 12, 12:34
    </Text>
  </span>
)

const Content = (): React.JSX.Element => (
  <div className="bg-white rounded p-6">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Text variant="info" tag="div">
          Origin
        </Text>
        <Text weight="semibold">US Warehouse</Text>
      </div>
      <div className="text-right">
        <Text variant="info" tag="div">
          Destination
        </Text>
        <Text weight="semibold">Chicago, IL</Text>
      </div>
    </div>
    <div className="mt-6">
      <Button variant="secondary" size="small" fullWidth>
        View details
      </Button>
    </div>
  </div>
)

const Template: StoryFn<typeof Accordion> = (args) => (
  <Accordion {...args}>
    <Accordion.Item
      header={<Header number="19346523/S/001" status="picking" />}
      defaultOpen
    >
      <Content />
    </Accordion.Item>
    <Accordion.Item
      header={<Header number="19346523/S/002" status="delivered" />}
    >
      <Content />
    </Accordion.Item>
    <Accordion.Item
      header={<Header number="19346523/S/003" status="shipped" />}
    >
      <Content />
    </Accordion.Item>
  </Accordion>
)

export const Default = Template.bind({})
Default.args = {}

/**
 * Once an item is open, its content is no longer clipped: a dropdown menu at
 * the bottom of the content opens over the items below it.
 */
export const WithDropdown: StoryFn<typeof Accordion> = (args) => (
  <Accordion {...args}>
    <Accordion.Item
      header={<Header number="19346523/S/001" status="shipped" />}
      defaultOpen
    >
      <div className="bg-white rounded p-6">
        <Dropdown
          className="w-full"
          menuPosition="bottom-left"
          dropdownLabel={
            <Button variant="secondary" size="small" fullWidth>
              Track shipping
            </Button>
          }
          dropdownItems={
            <>
              <DropdownItem label="1Z999AA10123456784" />
              <DropdownItem label="1Z999AA10123456785" />
              <DropdownItem label="1Z999AA10123456786" />
            </>
          }
        />
      </div>
    </Accordion.Item>
    <Accordion.Item
      header={<Header number="19346523/S/002" status="delivered" />}
    >
      <Content />
    </Accordion.Item>
  </Accordion>
)

/**
 * With `collapsible={false}` an item is always open: its header is a plain
 * heading, with no chevron. It can sit next to collapsible items.
 */
export const NonCollapsible: StoryFn<typeof Accordion> = (args) => (
  <Accordion {...args}>
    <Accordion.Item header="To pick" collapsible={false}>
      <Content />
    </Accordion.Item>
    <Accordion.Item header="Arriving" collapsible={false}>
      <Content />
    </Accordion.Item>
  </Accordion>
)
