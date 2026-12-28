import cn from "classnames"
import type React from "react"
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"
import { Icon } from "#ui/atoms/Icon"
import { lockBodyScroll, unlockBodyScroll } from "#ui/internals/bodyScrollLock"
import { DialogPortalContext } from "#ui/internals/dialogPortal"
import { OverlayContext } from "#ui/internals/overlayContext"
import { enterTopLayer, leaveTopLayer } from "#ui/internals/topLayerHost"

// Create a context for modal functions
const ModalContext = createContext<{
  onClose: () => void
  modalId: string
  dismissible: boolean
} | null>(null)

// Hook to use modal context
const useModalContext = () => {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error("Modal components must be used within a Modal")
  }
  return context
}

export type ModalProps = {
  /** Whether the modal is open */
  show?: boolean
  /** Accessible name fallback used when Modal.Header is not rendered. */
  ariaLabel?: string
  /** Called when the modal requests to close (e.g. header close button, and backdrop/Escape when `dismissible` is true). */
  onClose: () => void
  /** Modal content */
  children: React.ReactNode
  /**
   * Max width preset. `full` fills the viewport but for a small margin, with a fixed
   * height and the body scrolling inside it: for wide content, such as plans side by side.
   */
  size?: "full" | "large" | "medium" | "small" | "x-small"
  /**
   * Fixed height of the modal, as any CSS length (e.g. `clamp(480px, 70vh, 760px)`),
   * with the body scrolling inside it. For content that changes while the modal
   * is open, such as tabs or expandable rows, so the modal does not resize along
   * with it. The modal never grows past its maximum height, `min(90vh, 800px)`.
   */
  height?: string
  /**
   * Enables modal dismissal via backdrop click and Escape key.
   *
   * - true: backdrop + Escape can trigger onClose.
   * - false: backdrop + Escape are ignored; closing is allowed only via the header close button.
   */
  dismissible?: boolean
  /**
   * Turns the modal content into a `<form>`, so that `Header`, `Body` and `Footer`
   * all sit inside it: a `<Button type="submit">` placed in the footer then submits
   * the fields rendered in the (scrollable) body, with no wiring in between.
   *
   * Only one form per modal — nesting another `<form>` in the body is invalid HTML.
   */
  onSubmit?: React.FormEventHandler<HTMLFormElement>
  /**
   * Gives out the underlying `<dialog>` element.
   *
   * The dialog is opened with `showModal()`, so it lives in the browser's top
   * layer: anything portalled to `document.body` is painted *under* it, however
   * high its `z-index`. A floating panel that has to escape the body's scroll
   * area — a datepicker — therefore has to be portalled into this element, which
   * is full screen and does not clip its children. `InputSelect` does that on its
   * own and needs no ref.
   */
  dialogRef?: React.Ref<HTMLDialogElement>
}

type ModalComponent = React.ForwardRefExoticComponent<
  ModalProps & React.RefAttributes<HTMLDivElement>
> & {
  Header: React.FC<React.PropsWithChildren>
  Body: React.FC<
    React.PropsWithChildren<{
      /**
       * Drops the body's padding, for content that lays out its own: a row
       * running from edge to edge, or one that sticks to the top while the
       * body scrolls.
       */
      flush?: boolean
    }>
  >
  Footer: React.FC<React.PropsWithChildren>
}

const ModalRoot = (
  {
    show = false,
    ariaLabel,
    children,
    onClose,
    size = "small",
    dismissible = false,
    height,
    onSubmit,
    dialogRef: forwardedDialogRef,
  }: ModalProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) => {
  const modalId = useId()
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  // also kept in state, to hand it down to what is portalled into it
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(
    null,
  )

  const setDialogRef = useCallback(
    (node: HTMLDialogElement | null) => {
      dialogRef.current = node
      setDialogElement(node)
      if (typeof forwardedDialogRef === "function") {
        forwardedDialogRef(node)
      } else if (forwardedDialogRef != null) {
        ;(
          forwardedDialogRef as React.MutableRefObject<HTMLDialogElement | null>
        ).current = node
      }
    },
    [forwardedDialogRef],
  )

  useEffect(
    function syncDialogVisibility() {
      const dialog = dialogRef.current
      if (!dialog) return

      if (show && !dialog.open) {
        if (typeof dialog.showModal === "function") {
          dialog.showModal()
        } else {
          dialog.open = true
        }
        moveInitialFocus(dialog, panelRef.current)
        enterTopLayer(dialog)
        return () => {
          leaveTopLayer(dialog)
        }
      }

      if (!show && dialog.open) {
        if (typeof dialog.close === "function") {
          dialog.close()
        } else {
          dialog.open = false
        }
      }
    },
    [show],
  )

  useEffect(
    function manageDialogOverflow() {
      // A closed modal must not touch the shared body overflow, otherwise it
      // would clear the lock set by another modal that is still open.
      if (!show) return

      lockBodyScroll()
      // Cleanup runs when `show` flips to false and on unmount-while-open,
      // so the lock is always released exactly once per open.
      return unlockBodyScroll
    },
    [show],
  )

  const contentClassName = cn(
    "bg-white rounded shadow-xl flex flex-col",
    size === "full" ? "h-[calc(100dvh-2rem)]" : "max-h-[min(90vh,800px)]",
  )

  const content = (
    <ModalContext.Provider value={{ onClose, modalId, dismissible }}>
      {/* lets what sits in the modal (`Card`, `Alert`) adapt without a prop */}
      <OverlayContext.Provider value={{ surface: "modal" }}>
        <DialogPortalContext.Provider value={dialogElement}>
          {onSubmit != null ? (
            <form
              className={contentClassName}
              style={{ height }}
              onSubmit={onSubmit}
            >
              {children}
            </form>
          ) : (
            <div className={contentClassName} style={{ height }}>
              {children}
            </div>
          )}
        </DialogPortalContext.Provider>
      </OverlayContext.Provider>
    </ModalContext.Provider>
  )

  /**
   * The modal is rendered in a portal and uses the native dialog element for
   * keyboard and focus behavior. Backdrop click/Escape can request close unless
   * `dismissible` is false.
   */
  return createPortal(
    <div ref={ref}>
      <dialog
        ref={setDialogRef}
        aria-labelledby={ariaLabel != null ? undefined : `${modalId}-title`}
        aria-label={ariaLabel}
        className={cn(
          "fixed inset-0 m-0 p-4 border-none bg-transparent w-screen h-screen max-w-none max-h-none overflow-visible place-items-center backdrop:bg-transparent",
          show ? "grid" : "hidden",
        )}
        onCancel={(event) => {
          // React hands `cancel` up the component tree, not the DOM one: a dialog
          // rendered inside this one would close it along with itself
          if (event.target !== event.currentTarget) return
          event.preventDefault()
          if (dismissible) {
            onClose()
          }
        }}
      >
        {/* A pointer-only shortcut: keyboard and screen reader users close the
            modal with Escape or the header close button, so the backdrop is
            neither focusable nor exposed. */}
        <div
          aria-hidden
          data-testid="modal-backdrop"
          className="fixed inset-0 z-60 bg-gray-900/90 animate-backdrop-fade-in"
          onClick={() => {
            if (dismissible) {
              onClose()
            }
          }}
        />
        <div
          ref={panelRef}
          // the landing spot for focus on open, see `moveInitialFocus`. Not a
          // control and out of the Tab order, so it shows no focus ring.
          tabIndex={-1}
          className={cn(
            "relative z-70 w-full outline-none",
            size === "full" && "max-w-300",
            size === "large" && "max-w-155 md:w-155",
            size === "medium" && "max-w-125 md:w-125",
            size === "small" && "max-w-105 md:w-105",
            size === "x-small" && "max-w-80 md:w-80",
          )}
          data-testid="modal"
        >
          {content}
        </div>
      </dialog>
    </div>,
    document.body,
  )
}

/**
 * `showModal()` focuses the first element marked `autofocus` or, failing that, the
 * first focusable one — which, with no field asking for focus, is the header close
 * button. A keyboard user who opened the modal with Enter and presses it again would
 * then close it straight away.
 *
 * In that case focus goes to the modal panel instead: the dialog's name is still
 * announced, and Tab reaches the close button and the content from there. A field
 * marked `autoFocus` keeps the focus the browser gave it.
 */
function moveInitialFocus(
  dialog: HTMLDialogElement,
  panel: HTMLDivElement | null,
): void {
  const focused = document.activeElement
  const landedOnChrome =
    focused == null ||
    focused === document.body ||
    focused === dialog ||
    (focused instanceof HTMLElement && focused.hasAttribute("data-modal-close"))
  if (landedOnChrome) {
    panel?.focus()
  }
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  ModalRoot,
) as ModalComponent

Modal.Header = ({ children }) => {
  const { onClose, modalId } = useModalContext()

  return (
    <div className="flex-none flex items-center justify-between px-6 py-4 border-b border-gray-200">
      <div
        id={`${modalId}-title`}
        className="font-semibold text-sm leading-tight"
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Close"
        data-modal-close
        className="p-2 -m-2"
        onClick={onClose}
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  )
}

Modal.Body = ({ children, flush = false }) => {
  return (
    <div className={cn("overflow-y-auto flex-1 min-h-0", { "p-6": !flush })}>
      {children}
    </div>
  )
}

Modal.Footer = ({ children }) => {
  return (
    <div
      className={cn(
        "flex-none p-6 space-y-2 relative",
        // Fades the scrolling body into the footer, so content cut off at the
        // boundary does not read as the end of it. A plain strip rather than a
        // scroll-aware one: it paints white over white wherever the body has
        // nothing there, so it already shows up only where it is needed.
        //
        // A pseudo-element rather than a child: `space-y-2` margins every child
        // but the last, which on an absolutely positioned one shifts the fade
        // off the edge it is meant to sit on.
        "before:content-[''] before:pointer-events-none before:absolute",
        "before:inset-x-0 before:bottom-full before:h-6",
        "before:bg-[linear-gradient(to_top,rgba(255,255,255,1)_0%,rgba(255,255,255,0)_100%)]",
      )}
      data-testid="modal-footer"
    >
      {children}
    </div>
  )
}

Modal.displayName = "Modal"
