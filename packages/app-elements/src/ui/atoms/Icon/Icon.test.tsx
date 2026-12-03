import { type RenderResult, render, screen } from "@testing-library/react"
import { Icon } from "./Icon"

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = (): SetupResult => {
  const utils = render(<Icon data-testid="my-icon" name="arrowLeft" />)
  const element = utils.getByTestId("my-icon")
  return {
    element,
    ...utils,
  }
}

describe("Icon", () => {
  test("Should be rendered", () => {
    const { element } = setup()
    expect(element).toBeVisible()
  })

  test("Should be hidden from assistive technology by default", () => {
    const { element } = setup()
    expect(element).toHaveAttribute("aria-hidden", "true")
    expect(screen.queryByRole("img")).not.toBeInTheDocument()
  })

  test("Should be an image named by its label", () => {
    render(<Icon name="warning" label="Warning" />)
    const image = screen.getByRole("img", { name: "Warning" })
    expect(image).not.toHaveAttribute("aria-hidden")
  })
})
