import { type RenderResult, render } from "@testing-library/react"
import { StatusIcon } from "./StatusIcon"

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = (): SetupResult => {
  const utils = render(<StatusIcon data-testid="my-icon" name="arrowLeft" />)
  const element = utils.getByTestId("my-icon")
  return {
    element,
    ...utils,
  }
}

describe("StatusIcon", () => {
  test("Should be rendered", () => {
    const { element } = setup()
    expect(element).toBeVisible()
  })
})

describe("StatusIcon backgrounds", () => {
  test.each([
    ["green", "bg-green-700"],
    ["orange", "bg-orange-800"],
    ["red", "bg-red-700"],
    ["gray", "bg-gray-500"],
    ["lightGray", "bg-gray-400"],
    ["teal", "bg-teal"],
    ["black", "bg-gray-800"],
  ] as const)(
    "Should draw the white icon on a contrasted %s fill",
    (background, fillClass) => {
      const { getByTestId } = render(
        <StatusIcon data-testid="icon" name="check" background={background} />,
      )
      const { classList } = getByTestId("icon")
      expect(classList).toContain(fillClass)
      expect(classList).toContain("text-white")
    },
  )
})
