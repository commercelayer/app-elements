import type { Meta, StoryFn } from "@storybook/react-vite"
import { InputFeedback } from "#ui/forms/InputFeedback"

const setup: Meta<typeof InputFeedback> = {
  title: "Forms/ui/InputFeedback",
  component: InputFeedback,
}
export default setup

const Template: StoryFn<typeof InputFeedback> = (args) => (
  <InputFeedback {...args} />
)

export const Default = Template.bind({})
Default.args = {
  message: `Name can't be blank`,
}

export const Success = Template.bind({})
Success.args = {
  variant: "success",
  message: `Valid data found`,
}

export const Warning = Template.bind({})
Warning.args = {
  variant: "warning",
  message: `Please check your app configuration`,
}

/** A message that wraps keeps the icon on its first line. */
export const LongMessage = Template.bind({})
LongMessage.args = {
  variant: "warning",
  message:
    "The integration has the admin role: it can export all data, change payment and market settings, manage webhooks, and cancel or refund orders.",
}
