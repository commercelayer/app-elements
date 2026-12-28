import type { Meta, StoryFn } from "@storybook/react-vite"
import { Alert } from "#ui/atoms/Alert"
import { Button } from "#ui/atoms/Button"
import { Text } from "#ui/atoms/Text"

const setup: Meta<typeof Alert> = {
  title: "Atoms/Alert",
  component: Alert,
}
export default setup

const Template: StoryFn<typeof Alert> = (args) => (
  <Alert {...args}>
    The new total is $80,00, $3.00 more than the original total.
    <br />
    Adjust the total to make it equal or less.
  </Alert>
)

export const Default = Template.bind({})
Default.args = {
  status: "warning",
}

/**
 * A banner: no icon, a title, a line of text and small buttons.
 */
export const Banner: StoryFn<typeof Alert> = (args) => (
  <Alert {...args}>
    <div className="flex items-start justify-between gap-4">
      <div>
        <Text tag="div" weight="semibold">
          Self-Service ends on 9 Jan 2027
        </Text>
        <Text tag="div" size="small">
          Everything works until then, live mode included.
        </Text>
      </div>
      <Button size="small" variant="secondary">
        Resume subscription
      </Button>
    </div>
  </Alert>
)
Banner.args = {
  status: "info",
  icon: false,
}
