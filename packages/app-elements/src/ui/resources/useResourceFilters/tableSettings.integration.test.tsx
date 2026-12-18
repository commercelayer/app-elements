import { fireEvent, render, waitFor, within } from "@testing-library/react"
import { HttpResponse, http } from "msw"
import type { FC } from "react"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import type { ResourceTableColumn } from "#ui/resources/useResourceTable"
import { server } from "../../../mocks/server"
import { instructions } from "./mockedInstructions"
import type { TableSettingsConfig } from "./tableSettings"
import { useResourceFilters } from "./useResourceFilters"

// scoped by the mock token provider: mode `test`, organization `mock`, app `elements`
const storageKey = "elements:mock:test:table:orders"

const tableSettings: TableSettingsConfig = {
  listId: "orders",
  sortOptions: [
    { id: "number", label: "Order", sortBy: "number", kind: "text" },
    { id: "updated", label: "Updated", sortBy: "updated_at", kind: "date" },
    { id: "placed", label: "Placed", sortBy: "placed_at", kind: "schedule" },
  ],
  defaultSort: { id: "updated", direction: "desc" },
}

const columns: Array<ResourceTableColumn<"orders">> = [
  {
    header: "Order",
    sortBy: "number",
    cell: ({ resource }) => `#${resource.number}`,
  },
  {
    id: "status",
    header: "Status",
    hideable: true,
    cell: () => "placed",
  },
  {
    id: "reference",
    header: "Reference",
    hideable: true,
    defaultHidden: true,
    cell: () => "ref",
  },
]

function mockOrdersList(): { requestedSorts: Array<string | null> } {
  const requestedSorts: Array<string | null> = []
  server.use(
    http.get(`https://*/api/:version/orders`, ({ request }) => {
      requestedSorts.push(new URL(request.url).searchParams.get("sort"))
      return HttpResponse.json({
        data: [{ id: "order-1", type: "orders", attributes: { number: 1001 } }],
        meta: { record_count: 1, page_count: 1 },
      })
    }),
  )
  return { requestedSorts }
}

const Page: FC = () => {
  const { FiltersBar, FilteredTable } = useResourceFilters({
    instructions,
    tableSettings,
  })
  return (
    <>
      <FiltersBar queryString="" onUpdate={() => {}} />
      <FilteredTable type="orders" columns={columns} hideTitle />
    </>
  )
}

function renderPage(): ReturnType<typeof render> {
  return render(
    <TokenProvider kind="integration" appSlug="orders" devMode>
      <CoreSdkProvider>
        <Page />
      </CoreSdkProvider>
    </TokenProvider>,
  )
}

function headers(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("thead th")).map(
    (th) => th.textContent ?? "",
  )
}

describe("useResourceFilters with tableSettings", () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.pushState({}, "", "/")
  })

  test("fetches with the default sort and shows the default columns", async () => {
    const { requestedSorts } = mockOrdersList()
    const { container, getByText } = renderPage()

    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })
    expect(requestedSorts).toEqual(["-updated_at"])
    expect(headers(container)).toEqual(["Order", "Status"])
  })

  test("restores the stored sort and columns before the first fetch", async () => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 1,
        sort: { id: "number", direction: "asc" },
        columns: { status: false, reference: true },
      }),
    )
    const { requestedSorts } = mockOrdersList()
    const { container, getByText } = renderPage()

    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })
    expect(requestedSorts).toEqual(["number"])
    expect(headers(container)).toEqual(["Order", "Reference"])
    // the sorted column carries the arrow
    expect(
      container.querySelector('th[aria-sort="ascending"]'),
    ).toHaveTextContent("Order")
  })

  test("refetches and persists when the user picks another sort", async () => {
    const { requestedSorts } = mockOrdersList()
    const { getByText, getByRole } = renderPage()
    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })

    fireEvent.click(getByRole("button", { name: "common.table_settings.sort" }))
    const orderOption = getByRole("menuitemradio", { name: "Order" })
    fireEvent.click(orderOption)

    // a text field starts from A → Z, whatever the previous direction was
    await waitFor(() => {
      expect(requestedSorts.at(-1)).toBe("number")
    })
    // the menu stays open, and the direction words follow the new option kind
    // (`t` returns the key in tests)
    expect(
      getByRole("menuitemradio", { name: "common.table_settings.a_to_z" }),
    ).toHaveAttribute("aria-checked", "true")
    expect(
      JSON.parse(window.localStorage.getItem(storageKey) ?? "null").sort,
    ).toEqual({ id: "number", direction: "asc" })

    fireEvent.click(
      getByRole("menuitemradio", { name: "common.table_settings.z_to_a" }),
    )
    await waitFor(() => {
      expect(requestedSorts.at(-1)).toBe("-number")
    })

    // back to a date: newest first again, not the Z → A just picked
    fireEvent.click(getByRole("menuitemradio", { name: "Updated" }))
    await waitFor(() => {
      expect(requestedSorts.at(-1)).toBe("-updated_at")
    })
  })

  test("shows and hides columns without refetching", async () => {
    const { requestedSorts } = mockOrdersList()
    const { container, getByText, getByRole } = renderPage()
    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })
    const requestsBefore = requestedSorts.length

    fireEvent.click(
      getByRole("button", { name: "common.table_settings.columns" }),
    )
    const menu = getByText("common.table_settings.edit_columns").parentElement
    assertToBeDefined(menu)
    // only the hideable columns are listed
    expect(
      within(menu)
        .getAllByRole("menuitemcheckbox")
        .map((item) => item.getAttribute("aria-label")),
    ).toEqual(["Status", "Reference"])
    // the primary column is listed too, first, locked
    const locked = within(menu).getByRole("menuitem", { name: "Order" })
    expect(locked).toBeDisabled()
    expect(menu.textContent?.indexOf("Order")).toBeLessThan(
      menu.textContent?.indexOf("Status") ?? 0,
    )

    fireEvent.click(
      within(menu).getByRole("menuitemcheckbox", { name: "Reference" }),
    )
    fireEvent.click(
      within(menu).getByRole("menuitemcheckbox", { name: "Status" }),
    )

    expect(headers(container)).toEqual(["Order", "Reference"])
    expect(requestedSorts).toHaveLength(requestsBefore)
    expect(
      JSON.parse(window.localStorage.getItem(storageKey) ?? "null").columns,
    ).toEqual({ reference: true, status: false })
  })

  test("words a schedule sort by what comes up soonest", async () => {
    const { requestedSorts } = mockOrdersList()
    const { getByText, getByRole, getAllByRole } = renderPage()
    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })

    fireEvent.click(getByRole("button", { name: "common.table_settings.sort" }))
    fireEvent.click(getByRole("menuitemradio", { name: "Placed" }))

    // a schedule starts from the soonest
    await waitFor(() => {
      expect(requestedSorts.at(-1)).toBe("placed_at")
    })
    expect(
      getAllByRole("menuitemradio")
        .slice(-2)
        .map((item) => item.getAttribute("aria-label")),
    ).toEqual([
      "common.table_settings.soonest_first",
      "common.table_settings.latest_first",
    ])
    expect(
      getByRole("menuitemradio", {
        name: "common.table_settings.soonest_first",
      }),
    ).toHaveAttribute("aria-checked", "true")
  })

  test("restores the stored column order in the table and in the menu", async () => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 1,
        columns: { reference: true },
        order: ["reference", "status"],
      }),
    )
    mockOrdersList()
    const { container, getByText, getByRole } = renderPage()
    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })

    // the primary column stays first, whatever the order
    expect(headers(container)).toEqual(["Order", "Reference", "Status"])

    fireEvent.click(
      getByRole("button", { name: "common.table_settings.columns" }),
    )
    const menu = getByText("common.table_settings.edit_columns").parentElement
    assertToBeDefined(menu)
    expect(
      within(menu)
        .getAllByRole("menuitemcheckbox")
        .map((item) => item.getAttribute("aria-label")),
    ).toEqual(["Reference", "Status"])
    // every movable column has its own drag handle
    expect(
      within(menu).getAllByRole("button", {
        name: "common.table_settings.reorder_column",
      }),
    ).toHaveLength(2)
  })

  test("draws the focus ring inside the column items and their drag handles", async () => {
    mockOrdersList()
    const { getByText, getByRole } = renderPage()
    await waitFor(() => {
      expect(getByText("#1001")).toBeVisible()
    })

    fireEvent.click(
      getByRole("button", { name: "common.table_settings.columns" }),
    )
    const menu = getByText("common.table_settings.edit_columns").parentElement
    assertToBeDefined(menu)
    const items = within(menu).getAllByRole("menuitemcheckbox")
    const handles = within(menu).getAllByRole("button", {
      name: "common.table_settings.reorder_column",
    })
    expect(handles.length).toBeGreaterThan(0)
    for (const control of [...items, ...handles]) {
      expect(control).toHaveClass("focus-ring-inset")
      expect(control).not.toHaveClass("outline-hidden")
    }
  })

  test("right-aligns an amount only while the user's order leaves it last", async () => {
    const amountColumns: Array<ResourceTableColumn<"orders">> = [
      { header: "Order", cell: ({ resource }) => `#${resource.number}` },
      {
        id: "amount",
        header: "Amount",
        kind: "amount",
        // on screen on mobile too, as in the orders app
        hideBelow: "never",
        hideable: true,
        cell: () => "€10,00",
      },
      {
        id: "status",
        header: "Status",
        hideable: true,
        cell: () => "placed",
      },
    ]
    const AmountPage: FC = () => {
      const { FilteredTable } = useResourceFilters({
        instructions,
        tableSettings,
      })
      return <FilteredTable type="orders" columns={amountColumns} hideTitle />
    }
    const amountHeader = (container: HTMLElement): HTMLElement | undefined =>
      Array.from(container.querySelectorAll<HTMLElement>("thead th")).find(
        (th) => th.textContent === "Amount",
      )

    // configuration order: Amount is last on mobile (right) but mid-table on
    // desktop, where it goes back to the left
    mockOrdersList()
    const first = render(
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <AmountPage />
        </CoreSdkProvider>
      </TokenProvider>,
    )
    await waitFor(() => {
      expect(first.getByText("#1001")).toBeVisible()
    })
    expect(amountHeader(first.container)).toHaveClass("md:text-left")
    first.unmount()

    // dragged last: right-aligned at every width
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ version: 1, order: ["status", "amount"] }),
    )
    mockOrdersList()
    const second = render(
      <TokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <AmountPage />
        </CoreSdkProvider>
      </TokenProvider>,
    )
    await waitFor(() => {
      expect(second.getByText("#1001")).toBeVisible()
    })
    const header = amountHeader(second.container)
    expect(header).toHaveAttribute("align", "right")
    expect(header).not.toHaveClass("md:text-left")
  })
})
