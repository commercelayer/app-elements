import { fireEvent, render, waitFor, within } from "@testing-library/react"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { ResourceLineItems } from "./ResourceLineItems"
import { presetLineItems } from "./ResourceLineItems.mocks"

const lineItemUpdate = vi.fn().mockResolvedValue({})
const lineItemDelete = vi.fn().mockResolvedValue({})
const { toast } = vi.hoisted(() => ({ toast: vi.fn() }))

vi.mock("#ui/composite/Toast", () => ({ toast }))

// Build an error that matches Core errors and satisfies CommerceLayerStatic.isApiError at runtime.
function makeApiError(detail: string): Error {
  return Object.assign(new Error("Unprocessable Entity"), {
    name: "ApiError",
    type: "response",
    errors: [{ code: "VALIDATION_ERROR", detail, status: "422", title: "" }],
  })
}

vi.mock("#providers/CoreSdkProvider", async (importOriginal) => {
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    useCoreApi: vi.fn().mockImplementation((resource, action) => {
      if (resource === "bundles" && action === "list") {
        return {
          data: [
            {
              sku_list: {
                sku_list_items: [
                  {
                    id: "LWKOPINkWM",
                    sku_code: "TSHIRTMS000000FFFFFFLXXX",
                    quantity: 1,
                    sku: {
                      name: "Black Men T-Shirt with White Logo (L)",
                      image_url:
                        "https://data.commercelayer.app/seed/images/skus/TSHIRTMS000000FFFFFFLXXX_FLAT.png",
                    },
                  },
                  {
                    id: "vWbjGINmWn",
                    sku_code: "SWEETHMUB7B7B7000000MXXX",
                    quantity: 2,
                    sku: {
                      name: "Sport Grey Unisex Hoodie Sweatshirt with Black Logo (M)",
                      image_url:
                        "https://data.commercelayer.app/seed/images/skus/HOODIEMX7F7F7F000000MXXX_FLAT.png",
                    },
                  },
                ],
              },
            },
          ],
          isLoading: false,
        }
      }
    }),
    useCoreSdkProvider: vi.fn().mockImplementation(() => ({
      sdkClient: {
        line_items: {
          update: lineItemUpdate,
          delete: lineItemDelete,
        },
      },
    })),
  }
})

describe("ResourceLineItems", () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it("should render", () => {
    const { getAllByRole, container } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.oneLine]} />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const rows = getAllByRole("row")
    expect(rows.length).toEqual(4)

    const [firstRow, secondRow, thirdRow, fourthRow] = rows
    assertToBeDefined(firstRow)
    assertToBeDefined(secondRow)
    assertToBeDefined(thirdRow)
    assertToBeDefined(fourthRow)

    expect(
      within(secondRow).getByText("Gray Baby Bib with Black Logo"),
    ).toBeInTheDocument()
    // the code reads as a subtitle under the name, in the same cell
    expect(
      within(secondRow).getByText("BABYBIBXA19D9D000000XXXX"),
    ).toBeInTheDocument()
    // unit price and quantity share one cell: "9.00€ x 2", not a separate badge
    expect(within(secondRow).getByText("9.00€ x 2")).toBeInTheDocument()
    expect(within(secondRow).getByText("9.00€ x 2")).not.toHaveClass("hidden")
    expect(within(secondRow).getByText("18.00€")).toBeInTheDocument()
    expect(within(thirdRow).getByRole("cell").children.length).toEqual(0)
    expect(within(fourthRow).getByRole("cell").children.length).toEqual(0)
  })

  it("should render the Footer prop when defined", () => {
    const { getAllByRole, container } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            items={[presetLineItems.oneLine]}
            footer={[
              {
                key: "example",
                element: <div>Ehi there!</div>,
              },
            ]}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const rows = getAllByRole("row")
    expect(rows.length).toEqual(5)

    const [, , , , fifthRow] = rows
    assertToBeDefined(fifthRow)

    expect(within(fifthRow).getByText("Ehi there!")).toBeInTheDocument()
  })

  it('should only show "type" equal to "line_items" ("item_type" attribute equal to "skus", "bundles" or "gift_cards" with amount greater than 0), "stock_line_items", "parcel_line_item" or "return_line_item"', () => {
    const { queryAllByText } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={Object.values(presetLineItems)} />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    expect(queryAllByText("Gray Baby Bib with Black Logo").length).toEqual(1)
    expect(queryAllByText("Welcome KIT").length).toEqual(1)
    expect(queryAllByText("name: Ringo Starr").length).toEqual(1)
    expect(
      queryAllByText("Gray Men T-Shirt with Black Logo (L)").length,
    ).toEqual(1)
    expect(queryAllByText("White Water Bottle with Black Logo").length).toEqual(
      1,
    )
    expect(queryAllByText("Reason").length).toEqual(1)
    expect(queryAllByText("Enamel Mug with Black Logo").length).toEqual(1)
    expect(queryAllByText("Gift card: €9,00").length).toEqual(0)
    expect(queryAllByText("Gift card: €100,00").length).toEqual(1)
  })

  it("should render the list item options", () => {
    const { getAllByRole, container } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.withOptions]} />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const rows = getAllByRole("row")
    expect(rows.length).toEqual(4)

    const [, , thirdRow] = rows
    assertToBeDefined(thirdRow)

    expect(within(thirdRow).getByRole("cell").children.length).toEqual(1)
    expect(within(thirdRow).getByText("Front Text")).toBeInTheDocument()
    expect(
      within(thirdRow).getByText("line1: Commerce Layer"),
    ).toBeInTheDocument()
    expect(
      within(thirdRow).getByText("line2: Composable Commerce API"),
    ).toBeInTheDocument()
    expect(within(thirdRow).getByText("Rear Text")).toBeInTheDocument()
    expect(within(thirdRow).getByText("name: Ringo Starr")).toBeInTheDocument()
    expect(within(thirdRow).getByText("team: Beatles")).toBeInTheDocument()
    expect(within(thirdRow).getByText("Special")).toBeInTheDocument()
    expect(
      within(thirdRow).getByText(
        "logo_url: http://data.commercelayer.com/long_url/logo.png",
      ),
    ).toBeInTheDocument()
    expect(
      within(thirdRow).getByText('colors: ["#400","#fff","#000fff"]'),
    ).toBeInTheDocument()
    expect(
      within(thirdRow).getByText('position: {"x":30,"y":10}'),
    ).toBeInTheDocument()
  })

  it("should render the bundle", () => {
    const { getAllByRole, container } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.withBundle]} />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const rows = getAllByRole("row")
    expect(rows.length).toEqual(4)

    const [firstRow, secondRow, thirdRow, fourthRow] = rows
    assertToBeDefined(firstRow)
    assertToBeDefined(secondRow)
    assertToBeDefined(thirdRow)
    assertToBeDefined(fourthRow)

    expect(within(secondRow).getByText("Welcome KIT")).toBeInTheDocument()
    expect(within(secondRow).getByText("WELCOME_KIT_001")).toBeInTheDocument()
    expect(within(secondRow).getByText("$10.00 x 1")).toBeInTheDocument()
    expect(within(secondRow).getByText("$10.00 x 1")).not.toHaveClass("hidden")
    expect(within(secondRow).getByText("$10.00")).toBeInTheDocument()
    expect(within(thirdRow).getByRole("cell").children.length).toEqual(1)
    expect(within(thirdRow).getByText("x 1")).toBeInTheDocument()
    expect(
      within(thirdRow).getByAltText("Black Men T-Shirt with White Logo (L)"),
    ).toHaveAttribute(
      "src",
      "https://data.commercelayer.app/seed/images/skus/TSHIRTMS000000FFFFFFLXXX_FLAT.png",
    )
    expect(
      within(thirdRow).getByText("Black Men T-Shirt with White Logo (L)"),
    ).toBeInTheDocument()
    expect(within(thirdRow).getByText("x 2")).toBeInTheDocument()

    expect(
      within(thirdRow).getByAltText(
        "Sport Grey Unisex Hoodie Sweatshirt with Black Logo (M)",
      ),
    ).toHaveAttribute(
      "src",
      "https://data.commercelayer.app/seed/images/skus/HOODIEMX7F7F7F000000MXXX_FLAT.png",
    )
    expect(
      within(thirdRow).getByText(
        "Sport Grey Unisex Hoodie Sweatshirt with Black Logo (M)",
      ),
    ).toBeInTheDocument()
    expect(within(fourthRow).getByRole("cell").children.length).toEqual(0)
  })

  it("should render the InputSpinner and the trash icon when editable", async () => {
    const { getAllByRole, container } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.oneLine]} editable />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const rows = getAllByRole("row")
    expect(rows.length).toEqual(4)

    const [, secondRow, thirdRow] = rows
    assertToBeDefined(secondRow)
    assertToBeDefined(thirdRow)

    const inputSpinner: HTMLInputElement =
      within(thirdRow).getByTestId("InputSpinner-input")
    const inputSpinnerDecrement: HTMLInputElement = within(
      thirdRow,
    ).getByTestId("InputSpinner-decrement")
    const inputSpinnerIncrement: HTMLInputElement = within(
      thirdRow,
    ).getByTestId("InputSpinner-increment")

    const swapButton: HTMLButtonElement | null =
      within(thirdRow).queryByLabelText("Swap")
    expect(swapButton).not.toBeInTheDocument()

    const deleteButton: HTMLButtonElement =
      within(thirdRow).getByLabelText("common.remove")

    expect(within(secondRow).getByText("9.00€ x 2")).toHaveClass("hidden")
    expect(within(thirdRow).getByRole("cell").children.length).toEqual(1)
    expect(inputSpinner).toBeInTheDocument()
    expect(inputSpinner.value).toEqual("2")
    expect(deleteButton).toBeInTheDocument()
    expect(deleteButton).not.toBeDisabled()

    await waitFor(() => {
      fireEvent.click(inputSpinnerIncrement)
    })

    expect(lineItemUpdate).toHaveBeenCalledTimes(1)
    expect(lineItemUpdate).toHaveBeenLastCalledWith({
      id: "Rew3423fwr",
      quantity: 3,
    })

    await waitFor(() => {
      fireEvent.click(inputSpinnerDecrement)
    })

    expect(lineItemUpdate).toHaveBeenCalledTimes(2)
    expect(lineItemUpdate).toHaveBeenLastCalledWith({
      id: "Rew3423fwr",
      quantity: 2,
    })

    await waitFor(() => {
      fireEvent.click(deleteButton)
    })

    expect(lineItemDelete).toHaveBeenCalledTimes(1)
    expect(lineItemDelete).toHaveBeenLastCalledWith("Rew3423fwr")
  })

  it("should show the api error and restore the quantity when the update is refused", async () => {
    lineItemUpdate.mockRejectedValueOnce(
      makeApiError("quantity - out of stock"),
    )
    const onChange = vi.fn()
    const { getAllByTestId } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            items={[presetLineItems.oneLine]}
            editable
            onChange={onChange}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    fireEvent.click(getAllByTestId("InputSpinner-increment")[0] as HTMLElement)

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith("quantity - out of stock", {
        type: "error",
      })
    })
    const inputSpinner = getAllByTestId(
      "InputSpinner-input",
    )[0] as HTMLInputElement
    expect(inputSpinner.value).toEqual("2")
    expect(inputSpinner).not.toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it("should show the api error and re-enable the actions when the removal is refused", async () => {
    lineItemDelete.mockRejectedValueOnce(makeApiError("cannot be deleted"))
    const onChange = vi.fn()
    const { getAllByLabelText, getAllByTestId } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            items={[presetLineItems.oneLine]}
            editable
            onChange={onChange}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    const deleteButton = getAllByLabelText("common.remove")[0] as HTMLElement
    fireEvent.click(deleteButton)

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith("cannot be deleted", {
        type: "error",
      })
    })
    expect(deleteButton).not.toBeDisabled()
    expect(getAllByTestId("InputSpinner-input")[0]).not.toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it("should fall back to a generic message when the error carries no detail", async () => {
    lineItemUpdate.mockRejectedValueOnce(makeApiError(""))
    const { getAllByTestId } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.oneLine]} editable />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    fireEvent.click(getAllByTestId("InputSpinner-increment")[0] as HTMLElement)

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith("common.could_not_update_item", {
        type: "error",
      })
    })
  })

  it("should render the swap action when `onSwap` is defined", () => {
    const onSwap = vi.fn()
    const { container, getAllByLabelText } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            editable
            onSwap={onSwap}
            items={[presetLineItems.oneLine, presetLineItems.withBundle]}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const swapButton = getAllByLabelText("common.swap")
    const deleteButton = getAllByLabelText("common.remove")

    expect(swapButton.length).toEqual(2)
    expect(deleteButton.length).toEqual(2)

    expect(swapButton[0]).toBeInTheDocument()
    expect(swapButton[0]).not.toBeDisabled()

    expect(swapButton[1]).toBeInTheDocument()
    expect(swapButton[1]).not.toBeDisabled()

    expect(deleteButton[0]).toBeInTheDocument()
    expect(deleteButton[0]).not.toBeDisabled()

    expect(deleteButton[1]).toBeInTheDocument()
    expect(deleteButton[1]).not.toBeDisabled()
  })

  it("should disable the remove action when `onSwap` is defined and the item is the last one in the order", () => {
    const onSwap = vi.fn()
    const { container, getAllByLabelText } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            editable
            onSwap={onSwap}
            items={[presetLineItems.oneLine]}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )
    expect(container).toMatchSnapshot()

    const swapButton = getAllByLabelText("common.swap")
    const deleteButton = getAllByLabelText("common.remove")

    expect(swapButton.length).toEqual(1)
    expect(deleteButton.length).toEqual(1)

    expect(swapButton[0]).toBeInTheDocument()
    expect(swapButton[0]).not.toBeDisabled()

    expect(deleteButton[0]).toBeInTheDocument()
    expect(deleteButton[0]).toBeDisabled()
  })

  // how shipments and stock transfers render their line items: no price at all,
  // so the quantity is the only number the row can show
  it("should render the details returned by `renderItemDetails` under each item", () => {
    const { getByText, queryByText } = render(
      <MockTokenProvider kind="integration" appSlug="shipments" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            items={[
              presetLineItems.stockLineItem,
              presetLineItems.parcelLineItem,
            ]}
            renderItemDetails={(item) =>
              item.type === "stock_line_items" ? (
                <span>Details of {item.sku_code}</span>
              ) : null
            }
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    expect(
      getByText(`Details of ${presetLineItems.stockLineItem.sku_code}`),
    ).toBeInTheDocument()
    expect(
      queryByText(`Details of ${presetLineItems.parcelLineItem.sku_code}`),
    ).toBeNull()
  })

  it("should show the quantity when no item has a price", () => {
    const { getByText } = render(
      <MockTokenProvider kind="integration" appSlug="shipments" devMode>
        <CoreSdkProvider>
          <ResourceLineItems
            items={[
              presetLineItems.stockLineItem,
              presetLineItems.parcelLineItem,
            ]}
          />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    expect(getByText("x 3")).toBeInTheDocument()
    expect(getByText("x 2")).toBeInTheDocument()
  })

  // returns show a total but no unit price of their own: the quantity has to
  // stand beside the total, the way it did before the desktop view
  it("should show both the quantity and the total for a return line item", () => {
    const { getByText } = render(
      <MockTokenProvider kind="integration" appSlug="returns" devMode>
        <CoreSdkProvider>
          <ResourceLineItems items={[presetLineItems.returnLineItem]} />
        </CoreSdkProvider>
      </MockTokenProvider>,
    )

    expect(getByText("x 1")).toBeInTheDocument()
    expect(getByText("€100,00")).toBeInTheDocument()
  })
})
