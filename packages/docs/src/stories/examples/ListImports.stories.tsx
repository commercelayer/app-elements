import type { Meta, StoryFn } from "@storybook/react-vite"
import { useState } from "react"
import { formatDate } from "#helpers/date"
import { formatNumber } from "#helpers/numbers"
import { formatResourceName } from "#helpers/resources"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { Badge, type BadgeProps } from "#ui/atoms/Badge"
import { EmptyState } from "#ui/atoms/EmptyState"
import { Icon } from "#ui/atoms/Icon"
import { Spacer } from "#ui/atoms/Spacer"
import { Text } from "#ui/atoms/Text"
import { Dropdown, DropdownItem } from "#ui/composite/Dropdown"
import { PageLayout } from "#ui/composite/PageLayout"
import { useResourceFilters } from "#ui/resources/useResourceFilters"
import type { FiltersInstructions } from "#ui/resources/useResourceFilters/types"
import type { ResourceTableColumn } from "#ui/resources/useResourceTable"

/**
 * The list page of the Imports app: a full width `PageLayout` with the create
 * button in its toolbar, then `FiltersBar`, `FilteredTable` and `FiltersDrawer`
 * from `useResourceFilters`.
 *
 * Every list page in the dashboard apps follows this shape; only the
 * instructions and the columns change.
 *
 * <span type="info">
 * Filters live in the url query string. This story keeps it in React state so
 * it works without a router: in an app, read it from your router and write it
 * back in `onUpdate`.
 * </span>
 */
const setup: Meta = {
  title: "Examples/List Imports",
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
      <TokenProvider kind="integration" appSlug="imports" devMode>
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
    label: "Status",
    type: "options",
    sdk: {
      predicate: "status_in",
      defaultOptions: ["pending", "in_progress", "interrupted", "completed"],
    },
    render: {
      component: "inputSelect",
      props: {
        options: [
          { value: "pending", label: "Pending" },
          { value: "in_progress", label: "In progress" },
          { value: "interrupted", label: "Interrupted" },
          { value: "completed", label: "Completed" },
        ],
      },
    },
  },
  {
    label: "Time range",
    type: "timeRange",
    sdk: {
      predicate: "created_at",
    },
    render: {
      component: "dateRangePicker",
    },
  },
  {
    label: "Search",
    type: "textSearch",
    sdk: {
      predicate: "resource_type_cont",
    },
    render: {
      component: "searchBar",
    },
  },
]

function StatusBadge({
  job,
}: {
  job: { status: string; errors_count?: number | null }
}): React.JSX.Element {
  const variants: Record<string, BadgeProps["variant"]> = {
    pending: "secondary",
    in_progress: "primary",
    interrupted: "danger",
    completed: (job.errors_count ?? 0) > 0 ? "warning" : "success",
  }
  const label =
    job.status === "completed" && (job.errors_count ?? 0) > 0
      ? "completed with errors"
      : job.status.replace("_", " ")

  return <Badge variant={variants[job.status] ?? "secondary"}>{label}</Badge>
}

const columns: Array<ResourceTableColumn<"imports">> = [
  {
    header: "Type",
    kind: "text",
    sortBy: "resource_type",
    cell: ({ resource }) => (
      <Text weight="medium">
        {formatResourceName({
          resource: resource.resource_type as Parameters<
            typeof formatResourceName
          >[0]["resource"],
          count: "plural",
          format: "title",
        })}
      </Text>
    ),
  },
  {
    header: "Records",
    kind: "count",
    sortBy: "inputs_size",
    cell: ({ resource }) => formatNumber({ value: resource.inputs_size }),
  },
  {
    header: "Errors",
    kind: "count",
    sortBy: "errors_count",
    cell: ({ resource }) => formatNumber({ value: resource.errors_count }),
  },
  {
    header: "Status",
    kind: "status",
    sortBy: "status",
    cell: ({ resource }) => <StatusBadge job={resource} />,
  },
  {
    header: "Created",
    kind: "datetime",
    sortBy: "created_at",
    cell: ({ resource }) =>
      formatDate({ format: "full", isoDate: resource.created_at }),
  },
  {
    header: "",
    kind: "actions",
    cell: () => (
      <Dropdown
        dropdownLabel={<Icon name="dotsThree" size="16" />}
        dropdownItems={[
          <DropdownItem key="download" icon="download" label="Download" />,
          <DropdownItem
            key="cancel"
            icon="xCircle"
            label="Cancel"
            variant="danger"
          />,
        ]}
      />
    ),
  },
]

export const Default: StoryFn = () => {
  const [queryString, setQueryString] = useState("")
  const { FilteredTable, FiltersBar, FiltersDrawer, hasActiveFilter } =
    useResourceFilters({ instructions })

  return (
    <PageLayout
      title="Imports"
      fullWidth
      toolbar={{
        buttons: [{ icon: "plus", label: "New import", size: "small" }],
      }}
    >
      <FiltersBar queryString={queryString} onUpdate={setQueryString} />
      <Spacer bottom="14">
        <FilteredTable
          type="imports"
          columns={columns}
          query={{ pageSize: 25 }}
          defaultSort="-created_at"
          hideTitle
          onRowClick={(job) => {
            console.log("open import", job.id)
          }}
          emptyState={
            <EmptyState
              title={hasActiveFilter ? "No imports found" : "No imports yet"}
              description={
                hasActiveFilter
                  ? "Try a different search or filter."
                  : "Imported records will show up here."
              }
            />
          }
        />
      </Spacer>
      <FiltersDrawer onUpdate={setQueryString} />
    </PageLayout>
  )
}
