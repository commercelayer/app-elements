import { fireEvent, type RenderResult, render } from "@testing-library/react"
import type { InputProps } from "./Input"
import { Input } from "./Input"

interface SetupProps extends InputProps {
  id: string
}

type SetupResult = RenderResult & {
  element: HTMLInputElement
}

const setup = ({ id, type }: SetupProps): SetupResult => {
  const utils = render(<Input data-testid={id} type={type} />)
  const element = utils.getByTestId(id) as HTMLInputElement
  return {
    element,
    ...utils,
  }
}

describe("Input", () => {
  test("Should be rendered", () => {
    const { element } = setup({
      id: "my-input",
      type: "text",
    })
    expect(element).toBeInTheDocument()
  })
  test("Should update value", () => {
    const { element } = setup({
      id: "my-input",
      type: "text",
    })
    expect(element.value).toBe("")
    fireEvent.change(element, { target: { value: "I love Commerce Layer" } })
    expect(element.value).toBe("I love Commerce Layer")
  })

  // the suffix continues the input: same border, and no rounded corner where they meet
  test("Should join the suffix to the input with the same border", () => {
    const { getByTestId, getByText } = render(
      <Input data-testid="my-input" suffix="%" />,
    )
    expect(getByTestId("my-input")).toHaveClass("rounded-e-none")
    expect(getByText("%")).toHaveClass("border-gray-400")
    expect(getByText("%")).not.toHaveClass("border-gray-200")
  })
})
