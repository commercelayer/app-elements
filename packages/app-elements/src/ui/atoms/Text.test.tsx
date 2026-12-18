import { type RenderResult, render } from "@testing-library/react"
import { Text, type TextProps } from "./Text"

interface SetupProps {
  variant?: TextProps["variant"]
  tag?: "span" | "div"
  className?: string
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ variant, tag, className }: SetupProps): SetupResult => {
  const utils = render(
    <Text
      data-testid="my-text"
      tag={tag}
      variant={variant}
      className={className}
    >
      Lorem ipsum
    </Text>,
  )
  const element = utils.getByTestId("my-text")
  return {
    element,
    ...utils,
  }
}

describe("Text", () => {
  test("Should be rendered", () => {
    const { element, getByText } = setup({})
    expect(element).toBeInTheDocument()
    expect(getByText("Lorem ipsum")).toBeInTheDocument()
    expect(element.tagName).toBe("SPAN")
  })

  // the "—" of an empty value is content: gray-300 was 1.87:1 on white (WCAG 1.4.3)
  test("Should render the disabled variant in gray-400", () => {
    const { element } = setup({ variant: "disabled" })
    expect(element).toHaveClass("text-gray-400")
    expect(element).not.toHaveClass("text-gray-300")
  })

  test("Should be as div", () => {
    const { element } = setup({ tag: "div", variant: "success" })
    expect(element.tagName).toBe("DIV")
  })

  test("Should render a danger variant", () => {
    const { element } = setup({ variant: "danger" })
    expect(element.className).toContain("text-red-700")
  })

  test("Should render a success variant", () => {
    const { element } = setup({ variant: "success" })
    expect(element.className).toContain("text-green-700")
  })

  test("Should render a warning variant", () => {
    const { element } = setup({ variant: "warning" })
    expect(element.className).toContain("text-orange-800")
  })

  test("Should render a primary variant", () => {
    const { element } = setup({ variant: "primary" })
    expect(element.className).toContain("text-primary")
  })

  test("Should accept custom className", () => {
    const { element } = setup({ className: "my-custom-css" })
    expect(element.className).toContain("my-custom-css")
  })
})
