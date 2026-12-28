import { fireEvent, render } from "@testing-library/react"
import { Modal } from "./Modal"

interface SetupOptions {
  dismissible?: boolean
  show?: boolean
}

const setup = ({ dismissible = false, show = true }: SetupOptions = {}) => {
  const onClose = vi.fn()

  const utils = render(
    <Modal show={show} onClose={onClose} dismissible={dismissible}>
      <Modal.Header>My Modal</Modal.Header>
      <Modal.Body>Body</Modal.Body>
    </Modal>,
  )

  const dialog = document.body.querySelector("dialog") as HTMLDialogElement
  const backdrop = utils.getByTestId("modal-backdrop")
  const closeButton = utils.getByLabelText("Close")

  return {
    ...utils,
    onClose,
    dialog,
    backdrop,
    closeButton,
  }
}

describe("Modal", () => {
  test("Should not close on backdrop click when dismissible is false", () => {
    const { backdrop, onClose } = setup({ dismissible: false })

    fireEvent.click(backdrop)

    expect(onClose).not.toHaveBeenCalled()
  })

  test("Should not close on Escape cancel event when dismissible is false", () => {
    const { dialog, onClose } = setup({ dismissible: false })

    fireEvent(dialog, new Event("cancel", { cancelable: true }))

    expect(onClose).not.toHaveBeenCalled()
  })

  test("Should let the keyboard activate the close button when dismissible is false", () => {
    const { closeButton } = setup({ dismissible: false })

    // `fireEvent` returns false when a handler called `preventDefault()`, which
    // is what would stop Enter and Space from activating the button
    expect(fireEvent.keyDown(closeButton, { key: "Enter" })).toBe(true)
    expect(fireEvent.keyDown(closeButton, { key: " " })).toBe(true)
  })

  test("Should keep a fixed height only when given one", () => {
    const { getByTestId, rerender } = render(
      <Modal show onClose={vi.fn()}>
        <Modal.Body>Short</Modal.Body>
      </Modal>,
    )
    expect(
      (getByTestId("modal").firstElementChild as HTMLElement).style.height,
    ).toBe("")

    rerender(
      <Modal show onClose={vi.fn()} height="500px">
        <Modal.Body>Short</Modal.Body>
      </Modal>,
    )
    expect(
      (getByTestId("modal").firstElementChild as HTMLElement).style.height,
    ).toBe("500px")
  })

  test("Should fill the viewport with the `full` size", () => {
    const { getByTestId } = render(
      <Modal show onClose={vi.fn()} size="full">
        <Modal.Body>Plans</Modal.Body>
      </Modal>,
    )
    expect(getByTestId("modal")).toHaveClass("max-w-300")
    const content = getByTestId("modal").firstElementChild as HTMLElement
    expect(content).toHaveClass("h-[calc(100dvh-2rem)]")
    expect(content).not.toHaveClass("max-h-[min(90vh,800px)]")
  })

  test("Should move focus to the modal panel on open, not to the close button", () => {
    const { closeButton, getByTestId } = setup()

    expect(closeButton).not.toHaveFocus()
    expect(getByTestId("modal")).toHaveFocus()
  })

  test("Should leave focus on a field marked autoFocus", () => {
    const { getByLabelText } = render(
      <Modal show onClose={vi.fn()}>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>
          <label>
            Name
            {/* biome-ignore lint/a11y/noAutofocus: the behaviour under test */}
            <input autoFocus />
          </label>
        </Modal.Body>
      </Modal>,
    )

    expect(getByLabelText("Name")).toHaveFocus()
  })

  test("Should close on close button click when dismissible is false", () => {
    const { closeButton, onClose } = setup({ dismissible: false })

    fireEvent.click(closeButton)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test("Should close on backdrop click when dismissible is true", () => {
    const { backdrop, onClose } = setup({ dismissible: true })

    fireEvent.click(backdrop)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test("Should close on Escape cancel event when dismissible is true", () => {
    const { dialog, onClose } = setup({ dismissible: true })

    fireEvent(dialog, new Event("cancel", { cancelable: true }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test("Should keep dialog visibility in sync across open-close-open cycle", () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal show={false} onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )

    const dialog = document.body.querySelector("dialog") as HTMLDialogElement
    expect(dialog).toHaveClass("hidden")
    expect(dialog.open).toBe(false)

    rerender(
      <Modal show onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )
    expect(dialog).toHaveClass("grid")
    expect(dialog.open).toBe(true)

    rerender(
      <Modal show={false} onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )
    expect(dialog).toHaveClass("hidden")
    expect(dialog.open).toBe(false)

    rerender(
      <Modal show onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )
    expect(dialog).toHaveClass("grid")
    expect(dialog.open).toBe(true)
  })

  test("Should use ariaLabel when Modal.Header is not rendered", () => {
    const onClose = vi.fn()
    render(
      <Modal show onClose={onClose} ariaLabel="Details panel" dismissible>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )

    expect(document.body.querySelector("dialog")).toHaveAttribute(
      "aria-label",
      "Details panel",
    )
  })

  test("Should keep backdrop out of focus and of the accessibility tree", () => {
    const { backdrop } = setup({ dismissible: true })

    expect(backdrop.tagName).not.toBe("BUTTON")
    expect(backdrop).not.toHaveAttribute("tabindex")
    expect(backdrop).toHaveAttribute("aria-hidden", "true")
  })

  test("Should keep aria-labelledby associations unique with multiple modals", () => {
    const onClose = vi.fn()
    render(
      <>
        <Modal show onClose={onClose} dismissible>
          <Modal.Header>First Modal</Modal.Header>
          <Modal.Body>Body</Modal.Body>
        </Modal>
        <Modal show onClose={onClose} dismissible>
          <Modal.Header>Second Modal</Modal.Header>
          <Modal.Body>Body</Modal.Body>
        </Modal>
      </>,
    )

    const dialogs = Array.from(document.body.querySelectorAll("dialog"))
    expect(dialogs).toHaveLength(2)

    const firstLabelId = dialogs[0]?.getAttribute("aria-labelledby")
    const secondLabelId = dialogs[1]?.getAttribute("aria-labelledby")

    expect(firstLabelId).toBeTruthy()
    expect(secondLabelId).toBeTruthy()
    expect(firstLabelId).not.toBe(secondLabelId)
    expect(document.getElementById(firstLabelId ?? "")).toBeInTheDocument()
    expect(document.getElementById(secondLabelId ?? "")).toBeInTheDocument()
  })

  describe("body scroll lock", () => {
    afterEach(() => {
      document.body.style.overflow = ""
    })

    test("Should lock body scroll while open and restore on close", () => {
      const onClose = vi.fn()
      const { rerender } = render(
        <Modal show onClose={onClose} dismissible>
          <Modal.Body>Body</Modal.Body>
        </Modal>,
      )

      expect(document.body.style.overflow).toBe("hidden")

      rerender(
        <Modal show={false} onClose={onClose} dismissible>
          <Modal.Body>Body</Modal.Body>
        </Modal>,
      )

      expect(document.body.style.overflow).toBe("")
    })

    test("Should keep body locked while another modal is still open", () => {
      const onClose = vi.fn()

      // Two modals on the page: one open, one closed (e.g. two confirm dialogs).
      const { rerender } = render(
        <>
          <Modal show onClose={onClose} dismissible>
            <Modal.Body>Open</Modal.Body>
          </Modal>
          <Modal show={false} onClose={onClose} dismissible>
            <Modal.Body>Closed</Modal.Body>
          </Modal>
        </>,
      )

      expect(document.body.style.overflow).toBe("hidden")

      // Re-render: the still-closed modal must not clear the lock held by the open one.
      rerender(
        <>
          <Modal show onClose={onClose} dismissible>
            <Modal.Body>Open</Modal.Body>
          </Modal>
          <Modal show={false} onClose={onClose} dismissible>
            <Modal.Body>Closed</Modal.Body>
          </Modal>
        </>,
      )

      expect(document.body.style.overflow).toBe("hidden")
    })

    test("Should restore body scroll only after the last modal closes", () => {
      const onClose = vi.fn()
      const { rerender } = render(
        <>
          <Modal show onClose={onClose} dismissible>
            <Modal.Body>First</Modal.Body>
          </Modal>
          <Modal show onClose={onClose} dismissible>
            <Modal.Body>Second</Modal.Body>
          </Modal>
        </>,
      )

      expect(document.body.style.overflow).toBe("hidden")

      // Close one — lock must remain because the other is still open.
      rerender(
        <>
          <Modal show={false} onClose={onClose} dismissible>
            <Modal.Body>First</Modal.Body>
          </Modal>
          <Modal show onClose={onClose} dismissible>
            <Modal.Body>Second</Modal.Body>
          </Modal>
        </>,
      )

      expect(document.body.style.overflow).toBe("hidden")

      // Close the last one — now the lock is released.
      rerender(
        <>
          <Modal show={false} onClose={onClose} dismissible>
            <Modal.Body>First</Modal.Body>
          </Modal>
          <Modal show={false} onClose={onClose} dismissible>
            <Modal.Body>Second</Modal.Body>
          </Modal>
        </>,
      )

      expect(document.body.style.overflow).toBe("")
    })

    test("Should release the lock when an open modal unmounts", () => {
      const onClose = vi.fn()
      const { unmount } = render(
        <Modal show onClose={onClose} dismissible>
          <Modal.Body>Body</Modal.Body>
        </Modal>,
      )

      expect(document.body.style.overflow).toBe("hidden")

      unmount()

      expect(document.body.style.overflow).toBe("")
    })
  })

  test("Should fallback to open property when showModal/close are unavailable", () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal show={false} onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )

    const dialog = document.body.querySelector("dialog") as HTMLDialogElement
    const originalShowModal = dialog.showModal
    const originalClose = dialog.close

    Object.defineProperty(dialog, "showModal", {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(dialog, "close", {
      configurable: true,
      value: undefined,
    })

    rerender(
      <Modal show onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )
    expect(dialog.open).toBe(true)

    rerender(
      <Modal show={false} onClose={onClose} dismissible>
        <Modal.Header>My Modal</Modal.Header>
        <Modal.Body>Body</Modal.Body>
      </Modal>,
    )
    expect(dialog.open).toBe(false)

    Object.defineProperty(dialog, "showModal", {
      configurable: true,
      value: originalShowModal,
    })
    Object.defineProperty(dialog, "close", {
      configurable: true,
      value: originalClose,
    })
  })
})
