import { render } from "@testing-library/react"
import { DescriptionList } from "./DescriptionList"

describe("DescriptionList", () => {
  test("renders each label with its value", () => {
    const { getByText } = render(
      <DescriptionList
        items={[
          { label: "Items", value: "4 items" },
          { label: "Weight", value: "500 gr" },
        ]}
      />,
    )

    expect(getByText("Items").tagName).toBe("DT")
    expect(getByText("Items").nextSibling).toHaveTextContent("4 items")
    expect(getByText("Weight").nextSibling).toHaveTextContent("500 gr")
  })

  test("puts every second item in the right column", () => {
    const { getByText } = render(
      <DescriptionList
        items={[
          { label: "Items", value: "4 items" },
          { label: "Weight", value: "500 gr" },
          { label: "Dimensions", value: "20 × 10 × 5 cm" },
        ]}
      />,
    )

    expect(getByText("Items").parentElement).toHaveClass("col-start-1")
    expect(getByText("Weight").parentElement).toHaveClass("col-start-2")
    expect(getByText("Dimensions").parentElement).toHaveClass("col-start-1")
  })

  test("keeps the column of an item whose sibling is null", () => {
    const { getByText, queryAllByRole } = render(
      <DescriptionList
        items={[null, { label: "Tracking", value: "1Z999" }, null, null]}
      />,
    )

    expect(getByText("Tracking").parentElement).toHaveClass("col-start-2")
    expect(queryAllByRole("term")).toHaveLength(1)
  })

  test("shows a dash for an empty value", () => {
    const { getByText } = render(
      <DescriptionList
        items={[
          { label: "EEL/PFC", value: null },
          { label: "Customs signer", value: "" },
        ]}
      />,
    )

    expect(getByText("EEL/PFC").nextSibling).toHaveTextContent(
      "—common.not_available",
    )
    expect(getByText("Customs signer").nextSibling).toHaveClass("text-gray-300")
  })
})
