import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "#ui/atoms/Button"
import { PageError } from "#ui/composite/PageError"

/**
 * The page an app renders when it cannot show what was asked: a resource that
 * does not exist, or a route the app does not have (`GenericPageNotFound` is
 * this page with the not found copy).
 */
const meta: Meta<typeof PageError> = {
  title: "Composite/PageError",
  component: PageError,
  parameters: {
    layout: "fullscreen",
  },
}

export default meta
type Story = StoryObj<typeof PageError>

export const Default: Story = {
  args: {
    errorName: "Not found",
    errorDescription: "We could not find the resource you are looking for.",
    actionButton: <Button variant="primary">Go back</Button>,
  },
}

/** With `pageTitle`, the page keeps its heading above the error. */
export const WithPageTitle: Story = {
  args: {
    ...Default.args,
    pageTitle: "Orders",
  },
}
