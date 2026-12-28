import type { Meta, StoryFn } from "@storybook/react-vite"
import { useState } from "react"
import { useStoryQueryString } from "src/components/useStoryQueryString"
import {
  getOrderDisplayStatus,
  getOrderPaymentStatusName,
} from "#dictionaries/orders"
import { formatDate } from "#helpers/date"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { EmptyState } from "#ui/atoms/EmptyState"
import { Spacer } from "#ui/atoms/Spacer"
import { Tab, Tabs } from "#ui/atoms/Tabs"
import { Text } from "#ui/atoms/Text"
import { PageLayout } from "#ui/composite/PageLayout"
import { ResourceStatusBadge } from "#ui/resources/ResourceStatusBadge"
import { useResourceFilters } from "#ui/resources/useResourceFilters"
import { instructions } from "#ui/resources/useResourceFilters/mockedInstructions"
import type { FormFullValues } from "#ui/resources/useResourceFilters/types"
import type { ResourceTableColumn } from "#ui/resources/useResourceTable"

/**
 * The list page of the Orders app: a full width `PageLayout` with `Tabs` for the
 * saved views, and in each tab the `FiltersBar` and `FilteredTable` from
 * `useResourceFilters`, with a single `FiltersDrawer` for the page.
 *
 * Each tab is a set of filters (`formValues`): switching tab replaces the
 * filters with the tab's own, and passing them to `FiltersBar` as
 * `defaultValues` keeps them out of the removable pills, so only what the user
 * adds on top shows up there.
 *
 * `tableSettings` adds the sort and columns menus to the bar: columns marked
 * `hideable` can be turned on and off, and the choice is stored per `listId`.
 *
 * <span type="info">
 * Filters live in the url query string. In an app, read it from your router
 * and write it back in `onUpdate`.
 * </span>
 */
const setup: Meta = {
  title: "Examples/List Orders",
  parameters: {
    layout: "fullscreen",
    docs: {
      source: {
        type: "code",
      },
    },
  },
  decorators: [
    (Story) => (
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <Story />
        </CoreSdkProvider>
      </TokenProvider>
    ),
  ],
}
export default setup

const tabs: Array<{ label: string; formValues: FormFullValues }> = [
  {
    label: "All",
    formValues: { status_in: ["placed", "approved", "cancelled"] },
  },
  { label: "Placed", formValues: { status_in: ["placed"] } },
  { label: "Approved", formValues: { status_in: ["approved"] } },
  { label: "Archived", formValues: { archived_at_null: "only" } },
]

const columns: Array<ResourceTableColumn<"orders">> = [
  {
    header: "Number",
    kind: "code",
    sortBy: "number",
    cell: ({ resource }) => (
      <Text weight="semibold">
        {resource.market?.name} #{resource.number}
      </Text>
    ),
  },
  {
    id: "placed",
    header: "Placed",
    kind: "datetime",
    hideable: true,
    cell: ({ resource }) =>
      formatDate({ format: "full", isoDate: resource.placed_at ?? undefined }),
  },
  {
    id: "customer",
    header: "Customer",
    kind: "text",
    hideable: true,
    cell: ({ resource }) => resource.customer_email,
  },
  {
    id: "status",
    header: "Status",
    kind: "status",
    hideable: true,
    cell: ({ resource }) => (
      <ResourceStatusBadge status={getOrderDisplayStatus(resource)} />
    ),
  },
  {
    id: "amount",
    header: "Amount",
    kind: "amount",
    hideable: true,
    cell: ({ resource }) => resource.formatted_total_amount,
  },
  {
    id: "payment_status",
    header: "Payment status",
    kind: "status",
    hideable: true,
    defaultHidden: true,
    cell: ({ resource }) => getOrderPaymentStatusName(resource.payment_status),
  },
]

export const Default: StoryFn = () => {
  const [activeTabIndex, setActiveTabIndex] = useState(0)
  const [queryString, setQueryString] = useStoryQueryString()
  const {
    FilteredTable,
    FiltersBar,
    FiltersDrawer,
    adapters,
    hasActiveFilter,
  } = useResourceFilters({
    instructions,
    tableSettings: {
      listId: "orders",
      sortOptions: [
        { id: "number", label: "Number", sortBy: "number", kind: "number" },
        {
          id: "placed",
          label: "Placed",
          sortBy: "placed_at",
          kind: "date",
        },
      ],
      defaultSort: { id: "number", direction: "desc" },
    },
  })

  return (
    <PageLayout
      title="Orders"
      fullWidth
      toolbar={{
        buttons: [{ icon: "plus", label: "New order", size: "small" }],
      }}
    >
      <Tabs
        defaultTab={activeTabIndex}
        onTabSwitch={(index) => {
          const tab = tabs[index]
          if (tab == null || index === activeTabIndex) return
          setActiveTabIndex(index)
          setQueryString(
            adapters.adaptFormValuesToUrlQuery({ formValues: tab.formValues }),
          )
        }}
      >
        {tabs.map((tab) => (
          <Tab key={tab.label} name={tab.label}>
            <Spacer top="2">
              <FiltersBar
                queryString={queryString}
                onUpdate={setQueryString}
                defaultValues={tab.formValues}
              />
            </Spacer>
            <Spacer bottom="14">
              <FilteredTable
                type="orders"
                columns={columns}
                query={{ include: ["market"], pageSize: 25 }}
                layout="fit-or-scroll"
                hideTitle
                onRowClick={(order) => {
                  console.log("open order", order.id)
                }}
                emptyState={
                  <EmptyState
                    title={
                      hasActiveFilter ? "No orders found" : "No orders yet"
                    }
                    description={
                      hasActiveFilter
                        ? "Try a different search or filter."
                        : "Placed orders will show up here."
                    }
                  />
                }
              />
            </Spacer>
          </Tab>
        ))}
      </Tabs>
      <FiltersDrawer onUpdate={setQueryString} />
    </PageLayout>
  )
}
