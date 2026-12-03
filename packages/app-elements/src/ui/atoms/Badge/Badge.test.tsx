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
})
