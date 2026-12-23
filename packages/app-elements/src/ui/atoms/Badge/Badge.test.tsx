import { type RenderResult, render } from "@testing-library/react"
import { Badge, type BadgeProps } from "./Badge"

interface SetupProps {
  id: string
  children: string
  variant: BadgeProps["variant"]
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ id, ...rest }: SetupProps): SetupResult => {
  const utils = render(<Badge data-testid={id} {...rest} />)
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("Badge", () => {
  test("Should be rendered", () => {
    const { element } = setup({
      id: "my-badge",
      children: "Completed",
      variant: "success",
    })
    expect(element).toBeInTheDocument()
    expect(element.tagName).toBe("DIV")
    expect(element.innerHTML).toContain("Completed")
  })

  test.each([
    ["danger-solid", "bg-red-700"],
    ["secondary-solid", "bg-gray-500"],
    ["success-solid", "bg-green-700"],
    ["teal-solid", "bg-teal-800"],
    ["warning-solid", "bg-orange-800"],
  ] as const)(
    "Should render %s with white text on a %s fill",
    (variant, fill) => {
      const { element } = setup({
        id: "my-badge",
        children: "Completed",
        variant,
      })
      expect(element).toHaveClass("text-white", fill)
    },
  )

  // text-brand on bg-brand-50 was 4.44:1, below 4.5:1 (WCAG 1.4.3)
  test("Should render brand with brand-500 text on its light fill", () => {
    const { element } = setup({
      id: "my-badge",
      children: "New",
      variant: "brand",
    })
    expect(element).toHaveClass("text-brand-500", "bg-brand-50")
  })
})
