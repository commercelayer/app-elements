import type { Meta, StoryFn } from "@storybook/react-vite"
import { useState } from "react"
import { useStoryQueryString } from "src/components/useStoryQueryString"
import { formatDate } from "#helpers/date"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { EmptyState } from "#ui/atoms/EmptyState"
import { Spacer } from "#ui/atoms/Spacer"
import { Tab, Tabs } from "#ui/atoms/Tabs"
import { Text } from "#ui/atoms/Text"
import { PageLayout } from "#ui/composite/PageLayout"
import { useResourceFilters } from "#ui/resources/useResourceFilters"
import type { FiltersInstructions } from "#ui/resources/useResourceFilters/types"
import type { ClientFor } from "#ui/resources/useResourceList/apiFlavour"
import {
  type ResourceTableColumn,
  useResourceTable,
} from "#ui/resources/useResourceTable"

const setup: Meta = {
  title: "Examples/List Provisioning Resources",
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
      // The providers are for the Core client the hooks always read. A
      // provisioning list never uses it — it fetches with the client it is given.
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <Story />
        </CoreSdkProvider>
      </TokenProvider>
    ),
  ],
}
export default setup

/* ------------------------------------------------------------------------- *
 * A stand-in for the Provisioning client.
 *
 * The real one is `CommerceLayerProvisioning({ accessToken })`, built by the app
 * from its own token. These stories build a small in-memory one instead, which
 * is the same thing the hooks see: a client is a set of resources, each with a
 * `list` that returns an array carrying its own `meta`.
 * ------------------------------------------------------------------------- */

interface FakeRecord {
  id: string
  created_at: string
  [attribute: string]: unknown
}

const membershipProfiles: FakeRecord[] = [
  { id: "role-1", name: "Admin", created_at: "2023-01-12T09:20:00.000Z" },
  { id: "role-2", name: "Read only", created_at: "2023-03-04T14:05:00.000Z" },
  {
    id: "role-3",
    name: "Order manager",
    created_at: "2024-02-19T11:45:00.000Z",
  },
  { id: "role-4", name: "Warehouse", created_at: "2024-07-01T08:30:00.000Z" },
  { id: "role-5", name: "Support", created_at: "2025-01-23T16:10:00.000Z" },
]

const memberships: FakeRecord[] = [
  ["Ada", "Lovelace", "ada@example.com", "Admin", "active"],
  ["Alan", "Turing", "alan@example.com", "Order manager", "active"],
  ["Grace", "Hopper", "grace@example.com", "Warehouse", "active"],
  ["Linus", "Torvalds", "linus@example.com", "Read only", "pending"],
].map(([firstName, lastName, email, profile, status], idx) => ({
  id: `membership-${idx}`,
  user_first_name: firstName,
  user_last_name: lastName,
  user_email: email,
  status,
  membership_profile: { name: profile },
  created_at: `2024-0${idx + 1}-15T10:00:00.000Z`,
}))

const apiCredentials: FakeRecord[] = [
  {
    id: "cred-1",
    name: "Storefront",
    kind: "sales_channel",
    created_at: "2023-02-24T10:00:00.000Z",
  },
  {
    id: "cred-2",
    name: "ERP sync",
    kind: "integration",
    created_at: "2023-10-17T13:20:00.000Z",
  },
  {
    id: "cred-3",
    name: "Checkout",
    kind: "sales_channel",
    created_at: "2024-01-05T09:15:00.000Z",
  },
  {
    id: "cred-4",
    name: "Admin webapp",
    kind: "webapp",
    created_at: "2024-06-11T17:40:00.000Z",
  },
  {
    id: "cred-5",
    name: "CLI",
    kind: "integration",
    created_at: "2025-03-08T12:00:00.000Z",
  },
]

/**
 * One resource of the fake client: honours `pageSize`, `pageNumber`, the
 * `sort` the table sets and the `*_i_cont` text filters a search writes, and answers with the `meta` the Provisioning API
 * returns — `pageCount`, `recordCount`, `currentPage`, `recordsPerPage`, and no
 * cursor, which only the Metrics API has.
 */
function fakeResource(records: FakeRecord[]): {
  list: (params: Record<string, unknown>) => Promise<FakeRecord[]>
} {
  return {
    list: async (params) => {
      const pageSize = Number(params.pageSize ?? 25)
      const pageNumber = Number(params.pageNumber ?? 1)

      // `name_i_cont`, `user_first_name_or_user_email_i_cont`, …; any other
      // filter (such as the organization) is what the API would scope by anyway
      const filtered = Object.entries(
        (params.filters ?? {}) as Record<string, unknown>,
      ).reduce((list, [predicate, value]) => {
        if (!predicate.endsWith("_i_cont") || typeof value !== "string") {
          return list
        }
        const attributes = predicate.slice(0, -"_i_cont".length).split("_or_")
        return list.filter((record) =>
          attributes.some((attribute) =>
            String(record[attribute] ?? "")
              .toLowerCase()
              .includes(value.toLowerCase()),
          ),
        )
      }, records)

      const sortExpression = Array.isArray(params.sort)
        ? String(params.sort[0] ?? "")
        : ""
      const descending = sortExpression.startsWith("-")
      const attribute = descending ? sortExpression.slice(1) : sortExpression

      const sorted =
        attribute === ""
          ? filtered
          : [...filtered].sort((a, b) => {
              const left = String(a[attribute] ?? "")
              const right = String(b[attribute] ?? "")
              return descending
                ? right.localeCompare(left)
                : left.localeCompare(right)
            })

      const page = sorted.slice(
        (pageNumber - 1) * pageSize,
        pageNumber * pageSize,
      )

      // the shape the SDK returns: an array with `meta` hung off it
      return Object.assign(page, {
        meta: {
          pageCount: Math.ceil(filtered.length / pageSize),
          recordCount: filtered.length,
          currentPage: pageNumber,
          recordsPerPage: pageSize,
        },
      })
    },
  }
}

const provisioningClient = {
  membership_profiles: fakeResource(membershipProfiles),
  memberships: fakeResource(memberships),
  api_credentials: fakeResource(apiCredentials),
} as unknown as ClientFor<"provisioning">

const rolesInstructions: FiltersInstructions = [
  {
    label: "Search",
    type: "textSearch",
    sdk: { predicate: "name_i_cont" },
    render: { component: "searchBar" },
  },
]

const usersInstructions: FiltersInstructions = [
  {
    label: "Search",
    type: "textSearch",
    sdk: {
      predicate: "user_first_name_or_user_last_name_or_user_email_i_cont",
    },
    render: { component: "searchBar" },
  },
]

const roleColumns: Array<
  ResourceTableColumn<"membership_profiles", "provisioning">
> = [
  {
    header: "Name",
    sortBy: "name",
    cell: ({ resource }) => <Text weight="medium">{resource.name ?? "-"}</Text>,
  },
  {
    header: "Created",
    kind: "datetime",
    sortBy: "created_at",
    cell: ({ resource }) => (
      <Text wrap="nowrap">
        {formatDate({ format: "date", isoDate: resource.created_at })}
      </Text>
    ),
  },
]

const userColumns: Array<ResourceTableColumn<"memberships", "provisioning">> = [
  {
    header: "User",
    cell: ({ resource }) => (
      <div>
        <Text tag="div" weight="medium">
          {resource.user_first_name} {resource.user_last_name}
        </Text>
        <Text tag="div" size="small" variant="info">
          {resource.user_email}
        </Text>
      </div>
    ),
  },
  {
    header: "Role",
    kind: "text",
    cell: ({ resource }) => resource.membership_profile?.name ?? "-",
  },
  {
    header: "Created",
    kind: "datetime",
    sortBy: "created_at",
    cell: ({ resource }) => (
      <Text wrap="nowrap">
        {formatDate({ format: "date", isoDate: resource.created_at })}
      </Text>
    ),
  },
]

type SdkFilters = NonNullable<
  ReturnType<typeof useResourceFilters>["sdkFilters"]
>

interface TeamTabProps {
  queryString: string
  onUpdate: (queryString: string) => void
}

/**
 * A tab's search is a single text filter, so the bar renders without a filters
 * button. `useResourceFilters` turns it into `sdkFilters`, which go into the
 * table's query: `FilteredTable` only lists Core resources.
 */
function RolesTab({ queryString, onUpdate }: TeamTabProps): React.JSX.Element {
  const { FiltersBar, sdkFilters } = useResourceFilters({
    instructions: rolesInstructions,
  })

  return (
    <>
      <FiltersBar queryString={queryString} onUpdate={onUpdate} />
      <Spacer bottom="14">
        {sdkFilters != null && <RolesTable filters={sdkFilters} />}
      </Spacer>
    </>
  )
}

function RolesTable({ filters }: { filters: SdkFilters }): React.JSX.Element {
  const isSearching = Object.keys(filters).length > 0
  const { ResourceTable, Pagination } = useResourceTable({
    type: "membership_profiles",
    api: "provisioning",
    client: provisioningClient,
    columns: roleColumns,
    query: { filters, pageSize: 25 },
    defaultSort: "-created_at",
    onRowClick: (profile) => {
      console.log("open role", profile.id)
    },
  })

  return (
    <>
      <ResourceTable
        emptyState={
          <EmptyState
            title={isSearching ? "No roles found!" : "No roles yet!"}
            icon="users"
            description={
              isSearching
                ? "No roles match your search."
                : "Create a role to group the permissions your team needs."
            }
          />
        }
      />
      <Pagination />
    </>
  )
}

function UsersTab({ queryString, onUpdate }: TeamTabProps): React.JSX.Element {
  const { FiltersBar, sdkFilters } = useResourceFilters({
    instructions: usersInstructions,
  })

  return (
    <>
      <FiltersBar queryString={queryString} onUpdate={onUpdate} />
      <Spacer bottom="14">
        {sdkFilters != null && <UsersTable filters={sdkFilters} />}
      </Spacer>
    </>
  )
}

function UsersTable({ filters }: { filters: SdkFilters }): React.JSX.Element {
  const { ResourceTable, Pagination } = useResourceTable({
    type: "memberships",
    api: "provisioning",
    client: provisioningClient,
    columns: userColumns,
    query: { filters, pageSize: 25 },
    defaultSort: "-created_at",
    onRowClick: (membership) => {
      console.log("open membership", membership.id)
    },
  })

  return (
    <>
      <ResourceTable
        emptyState={
          <EmptyState
            title="No users found!"
            icon="users"
            description="No users match your search."
          />
        }
      />
      <Pagination />
    </>
  )
}

/**
 * The Team page of the dashboard: users and roles in two tabs of a full width
 * `PageLayout`, each a search bar over a Provisioning table. The toolbar button
 * follows the tab.
 *
 * `useResourceList` and `useResourceTable` speak to the Provisioning API when
 * given `api: "provisioning"` — the resource types, query and returned records
 * are then the Provisioning SDK's (`membership_profiles`, `memberships`,
 * `api_credentials`, `organizations`, …) rather than the Core API's.
 *
 * **The caller passes the client.** app-elements has no provisioning token of
 * its own — `TokenProvider` never sees one — so a provisioning table is handed a
 * client and the types make it mandatory. An app typically wraps that injection
 * once, so its own call sites stay free of plumbing (see
 * `docs/adr/0001-provisioning-api-in-resource-list.md`):
 *
 * ```tsx
 * export function useProvisioningResourceTable<TResource extends ListableResourceType>(
 *   config: Omit<UseResourceTableConfig<TResource, "provisioning">, "api" | "client" | "metricsQuery">,
 * ): UseResourceTableReturn<TResource, "provisioning"> {
 *   const { sdkClient } = useProvisioningSdkProvider()
 *   return useResourceTable({ ...config, api: "provisioning", client: sdkClient })
 * }
 * ```
 *
 * Everything else is the same table you already know: sorting, pagination, the
 * loading skeleton, the empty state, and the refresh/remove signals.
 */
export const Default: StoryFn = () => {
  const [activeTab, setActiveTab] = useState<"users" | "roles">("users")
  const [queryString, setQueryString] = useStoryQueryString()

  return (
    <PageLayout
      title="Team"
      fullWidth
      toolbar={{
        buttons: [
          activeTab === "roles"
            ? { icon: "plus", label: "Create role", size: "small" }
            : { icon: "plus", label: "Invite user", size: "small" },
        ],
      }}
    >
      <Tabs
        onTabSwitch={(index) => {
          setActiveTab(index === 1 ? "roles" : "users")
          // each tab has its own search
          setQueryString("")
        }}
      >
        <Tab name="Users">
          <Spacer top="2">
            <UsersTab queryString={queryString} onUpdate={setQueryString} />
          </Spacer>
        </Tab>
        <Tab name="Roles">
          <Spacer top="2">
            <RolesTab queryString={queryString} onUpdate={setQueryString} />
          </Spacer>
        </Tab>
      </Tabs>
    </PageLayout>
  )
}

const columns: Array<ResourceTableColumn<"api_credentials", "provisioning">> = [
  {
    header: "Name",
    cell: ({ resource }) => <Text weight="medium">{resource.name}</Text>,
  },
  {
    header: "Kind",
    kind: "text",
    // no `sortBy`: it accepts only what the Provisioning API can sort api
    // credentials by — `id`, `mode`, `created_at`, `updated_at`, `reference`,
    // `reference_origin` — taken from the SDK, and `kind` is not among them, so
    // this column stays static rather than sending a sort the API would reject
    cell: ({ resource }) => <Text variant="info">{resource.kind}</Text>,
  },
  {
    header: "Created",
    kind: "datetime",
    sortBy: "created_at",
    cell: ({ resource }) => (
      <Text variant="info" wrap="nowrap">
        {formatDate({ format: "date", isoDate: resource.created_at })}
      </Text>
    ),
  },
]

/**
 * The table flavour, with the columns typed against the Provisioning resource:
 * `resource` in each `cell` is an `ApiCredential`, and `sortBy` accepts only the
 * attributes the Provisioning API can sort api credentials by.
 *
 * Sorting and pagination work exactly as they do on the Core API — both are
 * server-side, so they become query parameters the client sends. `defaultSort`
 * sets the initial sort; headers are inert, so a control outside the table
 * drives it from there through `sort` + `onSortChange` (or `setSort`).
 */
export const AsTable: StoryFn = () => {
  const { ResourceTable, Pagination } = useResourceTable({
    type: "api_credentials",
    api: "provisioning",
    client: provisioningClient,
    columns,
    query: {
      pageSize: 3,
    },
    defaultSort: "-created_at",
  })

  return (
    <>
      <ResourceTable title="API credentials" />
      <Pagination />
    </>
  )
}

AsTable.parameters = {
  layout: "padded",
}
