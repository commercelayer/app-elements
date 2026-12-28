import { render } from "@testing-library/react"
import { Button } from "./Button"

describe("Button", () => {
  it("Should be rendered", () => {
    const { getByRole } = render(<Button>click me</Button>)

    const button = getByRole("button")
    expect(button).toBeVisible()
    expect(button.innerHTML).toBe("click me")
    expect(button.tagName).toBe("BUTTON")
    expect(button).toBeInstanceOf(HTMLButtonElement)
  })

  it("Should render as primary variant", () => {
    const { getByRole } = render(<Button>click me</Button>)
    expect(getByRole("button").className).toContain("bg-black")
    expect(getByRole("button").className).toContain("text-white")
  })

  it("Should render as link variant", () => {
    const { getByRole } = render(<Button variant="link">click me</Button>)
    expect(getByRole("button").className).toContain("text-primary")
  })

  it("Should render as a gray link with the subtle tone", () => {
    const { getByRole } = render(
      <Button variant="link" tone="subtle">
        Cancel subscription
      </Button>,
    )
    const { className } = getByRole("button")
    expect(className).toContain("text-gray-500")
    expect(className).toContain("underline")
    expect(className).not.toContain("text-primary")
    expect(className).not.toContain("h-")
  })

  it("Should ignore the tone on a variant other than link", () => {
    const { getByRole } = render(
      <Button variant="secondary" tone="subtle">
        click me
      </Button>,
    )
    expect(getByRole("button").className).toContain("bg-white")
    expect(getByRole("button").className).not.toContain("text-gray-500")
  })

  it("Should render as secondary variant", () => {
    const { getByRole } = render(<Button variant="secondary">click me</Button>)
    expect(getByRole("button").className).toContain("bg-white")
    expect(getByRole("button").className).toContain("text-black")
    expect(getByRole("button").className).toContain("border border-gray-200")
  })

  it("Should render as danger variant", () => {
    const { getByRole } = render(<Button variant="danger">click me</Button>)
    const { className } = getByRole("button")
    expect(className).toContain("bg-red-700")
    expect(className).toContain("text-white")
    expect(className).toContain("border border-red-700")
  })

  it("Should keep a contrasted danger variant on hover", () => {
    const { getByRole } = render(<Button variant="danger">click me</Button>)
    const { className } = getByRole("button")
    expect(className).toContain("hover:bg-red-800")
    expect(className).not.toContain("hover:bg-red-300")
  })

  it("Should render as size small", () => {
    const { getByRole } = render(<Button size="small">click me</Button>)
    expect(getByRole("button").className).toContain("px-4")
    expect(getByRole("button").className).toContain("h-9")
  })

  it("Should render as size regular (default)", () => {
    const { getByRole } = render(<Button>click me</Button>)
    expect(getByRole("button").className).toContain("px-4")
    expect(getByRole("button").className).toContain("h-10")
  })

  it("Should render with flex alignment", () => {
    const { getByRole } = render(<Button alignItems="center">click me</Button>)
    expect(getByRole("button").className).toContain("inline-flex")
    expect(getByRole("button").className).toContain("gap-1")
    expect(getByRole("button").className).toContain("items-center")
  })
})
