import { act, fireEvent, render, waitFor } from "@testing-library/react"
import { createRef } from "react"
import { Tooltip, type TooltipRefProps } from "./Tooltip"

describe("Tooltip", () => {
  const originalResizeObserver = global.ResizeObserver
  beforeAll(() => {
    global.ResizeObserver = class ResizeObserver {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    }
  })
  afterAll(() => {
    global.ResizeObserver = originalResizeObserver
  })

  test("render a tooltip", async () => {
    const { getByText } = render(
      <Tooltip label="discover more" content="content..." />,
    )
    expect(getByText("discover more")).toBeInTheDocument()
  })

  test("should open tooltip on mouse hover", async () => {
    const { getByText } = render(
      <Tooltip label="Hover me" content="This is a tooltip." />,
    )

    act(() => {
      fireEvent.mouseEnter(getByText("Hover me"))
    })

    await waitFor(() => {
      expect(getByText("This is a tooltip.")).toBeInTheDocument()
    })
  })

  test("should take the focus when the label is not focusable", () => {
    const { getByText } = render(
      <Tooltip label="Shipping info" content="Ships in 2 days" />,
    )
    expect(getByText("Shipping info")).toHaveAttribute("tabindex", "0")
  })

  test("should open on focus and close with Escape", async () => {
    const { getByText, queryByText } = render(
      <Tooltip label="Shipping info" content="Ships in 2 days" />,
    )

    act(() => {
      getByText("Shipping info").focus()
    })
    await waitFor(() => {
      expect(getByText("Ships in 2 days")).toBeInTheDocument()
    })

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" })
    })
    await waitFor(() => {
      expect(queryByText("Ships in 2 days")).not.toBeInTheDocument()
    })
  })

  test("should open when a focusable label gets the focus, without a Tab stop of its own", async () => {
    const { getByRole, getByText, queryByText } = render(
      <Tooltip
        label={<button type="button">Archive</button>}
        content="Archived orders can be restored."
      />,
    )
    const button = getByRole("button", { name: "Archive" })
    expect(button.parentElement).not.toHaveAttribute("tabindex")

    act(() => {
      button.focus()
    })
    await waitFor(() => {
      expect(getByText("Archived orders can be restored.")).toBeInTheDocument()
    })

    act(() => {
      button.blur()
    })
    await waitFor(() => {
      expect(
        queryByText("Archived orders can be restored."),
      ).not.toBeInTheDocument()
    })
  })

  test("should take the focus when the label is a disabled button", () => {
    const { getByRole } = render(
      <Tooltip
        label={
          <button type="button" disabled>
            Remove
          </button>
        }
        content="Can't remove the last item"
      />,
    )
    expect(
      getByRole("button", { name: "Remove" }).parentElement,
    ).toHaveAttribute("tabindex", "0")
  })

  test("should leave the focus alone when it is controlled through a ref", () => {
    const ref = createRef<TooltipRefProps>()
    const { getByText } = render(
      <Tooltip ref={ref} label="Shipping info" content="Ships in 2 days" />,
    )
    expect(getByText("Shipping info")).not.toHaveAttribute("tabindex")
    expect(ref.current?.open).toBeTypeOf("function")
  })

  test("names an icon-only label as a button", () => {
    const { getByRole } = render(
      <Tooltip
        label={<span>i</span>}
        aria-label="Shipping info"
        content="Shipped in 2 days"
      />,
    )
    const anchor = getByRole("button", { name: "Shipping info" })
    expect(anchor).toHaveAttribute("tabindex", "0")
  })

  test("leaves the name to a focusable label", () => {
    const { getByRole, queryByRole } = render(
      <Tooltip
        label={<button type="button">Help</button>}
        aria-label="Shipping info"
        content="Shipped in 2 days"
      />,
    )
    expect(getByRole("button", { name: "Help" })).toBeVisible()
    expect(queryByRole("button", { name: "Shipping info" })).toBeNull()
  })
})
