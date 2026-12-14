import { fireEvent, render } from "@testing-library/react"
import { Accordion } from "./Accordion"

describe("Accordion", () => {
  it("Should show only the content of the items that start open", () => {
    const { getByText, getByRole } = render(
      <Accordion>
        <Accordion.Item header="First" defaultOpen>
          First content
        </Accordion.Item>
        <Accordion.Item header="Second">Second content</Accordion.Item>
      </Accordion>,
    )

    expect(getByText("First content")).toBeVisible()
    expect(getByText("Second content")).not.toBeVisible()
    expect(getByRole("button", { name: "First" })).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    expect(getByRole("button", { name: "Second" })).toHaveAttribute(
      "aria-expanded",
      "false",
    )
  })

  it("Should toggle each item independently", () => {
    const { getByText, getByRole } = render(
      <Accordion>
        <Accordion.Item header="First" defaultOpen>
          First content
        </Accordion.Item>
        <Accordion.Item header="Second">Second content</Accordion.Item>
      </Accordion>,
    )

    fireEvent.click(getByRole("button", { name: "Second" }))
    expect(getByText("First content")).toBeVisible()
    expect(getByText("Second content")).toBeVisible()

    fireEvent.click(getByRole("button", { name: "First" }))
    expect(getByText("First content")).not.toBeVisible()
    expect(getByText("Second content")).toBeVisible()
  })

  it("Should link the header to its content", () => {
    const { getByRole, getByText } = render(
      <Accordion>
        <Accordion.Item header="First" defaultOpen>
          First content
        </Accordion.Item>
      </Accordion>,
    )

    const button = getByRole("button", { name: "First" })
    expect(button).toHaveAttribute(
      "aria-controls",
      getByText("First content").id,
    )
  })

  it("Should wrap each header in a heading of the given level", () => {
    const { getByRole } = render(
      <Accordion headingLevel={4}>
        <Accordion.Item header="First">First content</Accordion.Item>
      </Accordion>,
    )

    const heading = getByRole("heading", { level: 4, name: "First" })
    expect(heading).toContainElement(getByRole("button", { name: "First" }))
  })

  it("Should clip the content only while closed or animating", () => {
    const { getByRole, getByText } = render(
      <Accordion>
        <Accordion.Item header="First">First content</Accordion.Item>
      </Accordion>,
    )

    const clip = getByText("First content").parentElement
    const transition = clip?.parentElement
    expect(clip).toHaveClass("overflow-hidden")

    fireEvent.click(getByRole("button", { name: "First" }))
    expect(clip).toHaveClass("overflow-hidden")

    // once open, a dropdown menu in the content must not be cut off
    if (transition != null) fireEvent.transitionEnd(transition)
    expect(clip).not.toHaveClass("overflow-hidden")

    fireEvent.click(getByRole("button", { name: "First" }))
    expect(clip).toHaveClass("overflow-hidden")
  })

  it("Should not clip the content of an item that starts open", () => {
    const { getByText } = render(
      <Accordion>
        <Accordion.Item header="First" defaultOpen>
          First content
        </Accordion.Item>
      </Accordion>,
    )

    expect(getByText("First content").parentElement).not.toHaveClass(
      "overflow-hidden",
    )
  })

  it("Should hide the chevron from assistive tech", () => {
    const { getByRole } = render(
      <Accordion>
        <Accordion.Item header="First">First content</Accordion.Item>
      </Accordion>,
    )

    const chevron = getByRole("button", { name: "First" }).querySelector("svg")
    expect(chevron).toHaveAttribute("aria-hidden", "true")
  })

  it("Should always show a non-collapsible item, with no button", () => {
    const { getByText, getByRole, queryByRole } = render(
      <Accordion headingLevel={4}>
        <Accordion.Item header="To pick" collapsible={false}>
          To pick content
        </Accordion.Item>
        <Accordion.Item header="Arriving">Arriving content</Accordion.Item>
      </Accordion>,
    )

    expect(getByText("To pick content")).toBeVisible()
    expect(getByRole("heading", { level: 4, name: "To pick" })).toBeVisible()
    expect(queryByRole("button", { name: "To pick" })).toBeNull()
    expect(getByRole("button", { name: "Arriving" })).toBeVisible()
  })
})
