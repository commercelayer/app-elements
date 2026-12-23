import type { Meta, StoryFn } from "@storybook/react-vite"
import { A } from "#ui/atoms/A"
import { Hint } from "#ui/atoms/Hint"

const setup: Meta<typeof Hint> = {
  title: "Atoms/Hint",
  component: Hint,
}
export default setup

const Template: StoryFn<typeof Hint> = (args) => <Hint {...args} />

export const Default = Template.bind({})
Default.args = {
  children: "Please consider this as an helpful description",
}

export const WithIcon = Template.bind({})
WithIcon.args = {
  children: (
    <div>
      Check our <A href="https://docs.commercelayer.io/core">documentation</A>.
    </div>
  ),
  icon: "lightbulbFilament",
}

/** A text that wraps keeps the icon on its first line. */
export const WithIconAndLongText = Template.bind({})
WithIconAndLongText.args = {
  children:
    "Admin can also export all data, change payment and market settings, manage webhooks, and cancel or refund orders. Choose Operations unless this integration needs one of these actions.",
  icon: "warning",
}
