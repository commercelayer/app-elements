import type { Meta, StoryFn } from "@storybook/react-vite"
import { useState } from "react"
import { formatDate } from "#helpers/date"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { Avatar } from "#ui/atoms/Avatar"
import { EmptyState } from "#ui/atoms/EmptyState"
import { Spacer } from "#ui/atoms/Spacer"
import { Text } from "#ui/atoms/Text"
import { PageLayout } from "#ui/composite/PageLayout"
import { useResourceFilters } from "#ui/resources/useResourceFilters"
import type { FiltersInstructions } from "#ui/resources/useResourceFilters/types"
import type { ResourceTableColumn } from "#ui/resources/useResourceTable"

/**
 * The list page of the SKUs app. The first column pairs the image with the
 * name and code; the others are `hideable`, so the columns menu in the bar can
 * turn them on and off.
 *
 * <span type="info">
 * Filters live in the url query string. This story keeps it in React state so
 * it works without a router: in an app, read it from your router and write it
 * back in `onUpdate`.
 * </span>
 */
const setup: Meta = {
  title: "Examples/List SKUs",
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
      <TokenProvider kind="integration" appSlug="skus" devMode>
        <CoreSdkProvider>
          <Story />
        </CoreSdkProvider>
      </TokenProvider>
    ),
  ],
}
export default setup

const instructions: FiltersInstructions = [
  {
    label: "Search",
    type: "textSearch",
    sdk: {
      predicate: "name_or_code_cont",
    },
    render: {
      component: "searchBar",
    },
  },
]

const columns: Array<ResourceTableColumn<"skus">> = [
  {
    header: "SKU",
    sortBy: "code",
    cell: ({ resource }) => (
      <div className="flex items-center gap-4">
        <Avatar
          alt={resource.name}
          src={resource.image_url as `https://${string}`}
          size="small"
        />
        <div className="min-w-0 [&>*]:truncate">
          <Text tag="div" weight="medium">
            {resource.name}
          </Text>
          <Text tag="div" weight="medium" size="x-small" variant="info">
            {resource.code}
          </Text>
        </div>
      </div>
    ),
  },
  {
    id: "updated",
    header: "Updated at",
    kind: "datetime",
    hideable: true,
    cell: ({ resource }) =>
      formatDate({ format: "full", isoDate: resource.updated_at }),
  },
  {
    id: "created",
    header: "Created",
    kind: "datetime",
    hideable: true,
    defaultHidden: true,
    cell: ({ resource }) =>
      formatDate({ format: "full", isoDate: resource.created_at }),
  },
]

export const Default: StoryFn = () => {
  const [queryString, setQueryString] = useState("")
  const { FilteredTable, FiltersBar, FiltersDrawer, hasActiveFilter } =
    useResourceFilters({
      instructions,
      tableSettings: {
        listId: "skus",
        sortOptions: [
          { id: "code", label: "SKU", sortBy: "code", kind: "text" },
          {
            id: "updated",
            label: "Updated at",
            sortBy: "updated_at",
            kind: "date",
          },
        ],
        defaultSort: { id: "code", direction: "asc" },
      },
    })

  return (
    <PageLayout
      title="SKUs"
      fullWidth
      toolbar={{
        buttons: [{ icon: "plus", label: "New SKU", size: "small" }],
      }}
    >
      <FiltersBar queryString={queryString} onUpdate={setQueryString} />
      <Spacer bottom="14">
        <FilteredTable
          type="skus"
          columns={columns}
          query={{ pageSize: 25 }}
          layout="fit-or-scroll"
          hideTitle
          onRowClick={(sku) => {
            console.log("open sku", sku.id)
          }}
          emptyState={
            <EmptyState
              title={hasActiveFilter ? "No SKUs found" : "No SKUs yet"}
              description={
                hasActiveFilter
                  ? "Try a different search or filter."
                  : "Add a SKU to start selling it."
              }
            />
          }
        />
      </Spacer>
      <FiltersDrawer onUpdate={setQueryString} />
    </PageLayout>
  )
}
