import type { Meta, StoryFn } from "@storybook/react-vite"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import {
  ResourceDetailsTimeline,
  ResourceDetailsTimelineItem,
} from "#ui/resources/ResourceDetailsModal"

/**
 * Dated items grouped by day, the layout of the Events tab of
 * `useResourceDetailsModal`. Use it for a custom tab of that modal that lists
 * dated items, such as the transactions of a payment session, so it looks like
 * the Events tab next to it.
 *
 * `ResourceDetailsTimelineItem` is the card each item usually renders: title,
 * time and description, with the raw JSON once opened.
 */
const setup: Meta = {
  title: "Resources/ResourceDetailsTimeline",
  parameters: {
    layout: "padded",
  },
  decorators: [
    (Story) => (
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <Story />
      </TokenProvider>
    ),
  ],
}
export default setup

const transactions = [
  {
    id: "capture-1",
    title: "Capture",
    amount: "€42.00",
    created_at: "2026-12-20T15:10:00.000Z",
  },
  {
    id: "authorization-1",
    title: "Authorization",
    amount: "€42.00",
    created_at: "2026-12-20T09:30:00.000Z",
  },
  {
    id: "void-1",
    title: "Void",
    amount: "€12.00",
    created_at: "2026-12-18T11:05:00.000Z",
  },
]

export const Default: StoryFn = () => (
  <ResourceDetailsTimeline
    items={transactions}
    getDate={(transaction) => transaction.created_at}
    getKey={(transaction) => transaction.id}
    renderItem={(transaction) => (
      <ResourceDetailsTimelineItem
        title={transaction.title}
        isoDate={transaction.created_at}
        description={transaction.amount}
        code={transaction}
      />
    )}
  />
)
