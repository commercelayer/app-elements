import type { Meta, StoryFn } from "@storybook/react-vite"
import { Badge } from "#ui/atoms/Badge"
import { Button } from "#ui/atoms/Button"
import { Card } from "#ui/atoms/Card"
import { Text } from "#ui/atoms/Text"
import { Accordion } from "#ui/composite/Accordion"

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
  <Card overflow="visible">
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
      <Button variant="secondary" fullWidth>
        View details
      </Button>
    </div>
  </Card>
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
