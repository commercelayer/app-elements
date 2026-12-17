import { type RenderResult, render } from "@testing-library/react"
import { setVerbosity } from "ts-invariant"
import { StatusDot, type StatusDotProps } from "./StatusDot"

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ variant }: StatusDotProps): SetupResult => {
  setVerbosity("silent")
  const utils = render(<StatusDot data-testid="element" variant={variant} />)
  const element = utils.getByTestId("element")
  return {
    element,
    ...utils,
  }
}

describe("StatusDot", () => {
  test("Should be rendered", () => {
    const { element } = setup({ variant: "success" })
    expect(element).toBeInTheDocument()
  })

  // the light fills were below the 3:1 of a graphic on white (WCAG 1.4.11)
  test.each([
    ["success", "bg-green-700"],
    ["warning", "bg-orange-800"],
    ["danger", "bg-red-700"],
  ] as const)("Should fill the %s dot with %s", (variant, fill) => {
    const { element } = setup({ variant })
    expect(element.classList).toContain(fill)
  })
})
