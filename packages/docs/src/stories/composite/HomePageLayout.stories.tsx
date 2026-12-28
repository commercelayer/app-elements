import type { Meta, StoryObj } from "@storybook/react-vite"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { Text } from "#ui/atoms/Text"
import { HomePageLayout } from "#ui/composite/HomePageLayout"

/**
 * The `PageLayout` of an app's first page. It reads the app's settings from
 * `TokenProvider`: outside the dashboard it adds an "Apps" back button to the
 * dashboard hub, inside it leaves navigation to the dashboard.
 */
const meta: Meta<typeof HomePageLayout> = {
  title: "Composite/HomePageLayout",
  component: HomePageLayout,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <Story />
      </TokenProvider>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof HomePageLayout>

export const Default: Story = {
  args: {
    title: "Orders",
    children: <Text>Page content</Text>,
  },
}

export const WithToolbar: Story = {
  args: {
    ...Default.args,
    toolbar: {
      buttons: [{ icon: "plus", label: "New order", size: "small" }],
    },
  },
}
