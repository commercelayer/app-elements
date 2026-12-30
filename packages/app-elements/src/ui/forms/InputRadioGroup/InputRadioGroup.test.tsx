import { fireEvent, render } from "@testing-library/react"
import { Text } from "#ui/atoms/Text"
import { InputRadioGroup, type InputRadioGroupProps } from "./InputRadioGroup"

const options: InputRadioGroupProps["options"] = [
  {
    value: "BABYBIBXA19D9D000000XXXX",
    content: (
      <Text
        size="small"
        tag="div"
        weight="bold"
        data-testid="CheckboxList-label"
      >
        Gray Baby Bib with Black Logo
      </Text>
    ),
  },
  {
    value: "BASEBHAT000000FFFFFFXXXX",
    content: (
      <Text
        size="small"
        tag="div"
        weight="bold"
        data-testid="CheckboxList-label"
      >
        Black Baseball Hat with White Logo
      </Text>
    ),
  },
  {
    value: "HOODIEUL000000FFFFFFLXXX",
    content: (
      <Text
        size="small"
        tag="div"
        weight="bold"
        data-testid="CheckboxList-label"
      >
        Black Unisex Lightweight Hoodie
      </Text>
    ),
  },
]

describe("InputRadioGroup", () => {
  test("Should be rendered", () => {
    const { container } = render(
      <InputRadioGroup
        name="unique-name"
        options={options}
        onChange={() => {}}
      />,
    )
    expect(container).toBeInTheDocument()
  })

  test("Should start with all radio unchecked", () => {
    const { queryAllByTestId } = render(
      <InputRadioGroup
        name="unique-name"
        options={options}
        onChange={() => {}}
      />,
    )
    queryAllByTestId("InputRadioGroup-item").forEach((node) => {
      const radio = node.getElementsByTagName("input")[0]
      expect(radio).not.toBeChecked()
    })
  })

  test("Should start with one radio checked when defaultValue is set", () => {
    const { queryAllByTestId } = render(
      <InputRadioGroup
        name="unique-name"
        options={options}
        onChange={() => {}}
        defaultValue="BABYBIBXA19D9D000000XXXX"
      />,
    )

    queryAllByTestId("InputRadioGroup-item").forEach((node) => {
      const radio = node.getElementsByTagName("input")[0]
      assertToBeDefined(radio)
      if (radio.value === "BABYBIBXA19D9D000000XXXX") {
        expect(radio).toBeChecked()
      } else {
        expect(radio).not.toBeChecked()
      }
    })
  })

  test("Should received new value onChange", () => {
    const mockedOnChange = vi.fn()
    const { getAllByTestId } = render(
      <InputRadioGroup
        name="unique-name"
        options={options}
        onChange={mockedOnChange}
      />,
    )

    const [firstItem, secondItem, thirdItem] = getAllByTestId(
      "InputRadioGroup-item",
    )

    assertToBeDefined(firstItem)
    assertToBeDefined(secondItem)
    assertToBeDefined(thirdItem)

    expect(firstItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(secondItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(thirdItem.getElementsByTagName("input")[0]).not.toBeChecked()

    fireEvent.click(firstItem)
    expect(firstItem.getElementsByTagName("input")[0]).toBeChecked()
    expect(secondItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(thirdItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(mockedOnChange).lastCalledWith("BABYBIBXA19D9D000000XXXX")

    fireEvent.click(secondItem)
    expect(firstItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(secondItem.getElementsByTagName("input")[0]).toBeChecked()
    expect(thirdItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(mockedOnChange).lastCalledWith("BASEBHAT000000FFFFFFXXXX")

    fireEvent.click(thirdItem)
    expect(firstItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(secondItem.getElementsByTagName("input")[0]).not.toBeChecked()
    expect(thirdItem.getElementsByTagName("input")[0]).toBeChecked()
    expect(mockedOnChange).lastCalledWith("HOODIEUL000000FFFFFFLXXX")
  })

  test("Should name the group with aria-label", () => {
    const { getByRole } = render(
      <InputRadioGroup
        name="unique-name"
        aria-label="Shipping method"
        options={options}
        onChange={() => {}}
      />,
    )
    expect(getByRole("radiogroup", { name: "Shipping method" })).toBeVisible()
  })

  test.each([true, false])(
    "Should render one radio per option, named by its content, when showInput is %s",
    (showInput) => {
      const { getAllByRole } = render(
        <InputRadioGroup
          name="unique-name"
          options={options}
          showInput={showInput}
          defaultValue="BASEBHAT000000FFFFFFXXXX"
          onChange={() => {}}
        />,
      )
      const radios = getAllByRole("radio")
      expect(radios).toHaveLength(3)
      radios.forEach((radio) => {
        expect(radio.tagName).toBe("INPUT")
        // no wrapper announces itself as a second radio around the native one
        expect(radio.parentElement?.closest("[role=radio]")).toBeNull()
      })
      const checked = getAllByRole("radio", {
        name: "Black Baseball Hat with White Logo",
      })
      expect(checked).toHaveLength(1)
      expect(checked[0]).toBeChecked()
    },
  )

  test("Should keep the radios focusable when showInput is false", () => {
    const { getByRole } = render(
      <InputRadioGroup
        name="unique-name"
        options={options}
        showInput={false}
        onChange={() => {}}
      />,
    )
    const radio = getByRole("radio", { name: "Gray Baby Bib with Black Logo" })
    expect(radio).not.toHaveClass("hidden")
    radio.focus()
    expect(radio).toHaveFocus()
  })
})
