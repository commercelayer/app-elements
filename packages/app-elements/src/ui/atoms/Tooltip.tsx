import cn from "classnames"
import {
  forwardRef,
  type JSX,
  type ReactNode,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import {
  type PlacesType,
  Tooltip as ReactTooltip,
  type TooltipRefProps,
} from "react-tooltip"
import { getInnerText } from "#utils/children"

export type { TooltipRefProps } from "react-tooltip"

export interface TooltipProps {
  /** Tooltip unique identifier  */
  id?: string
  /** Label that triggers the opening of the tooltip  */
  label: ReactNode
  /**
   * Names the label for assistive technologies when it shows no text, such as
   * an icon. The label is then announced as a button.
   */
  "aria-label"?: string
  /** Content to be rendered inside the tooltip box */
  content: ReactNode
  /**
   * Desired direction where the tooltip content will be opened in relation to the label.
   * If the tooltip is too close to the edge of the screen, it will be repositioned automatically.
   * @default 'top'
   */
  direction?: Extract<
    PlacesType,
    "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end"
  >
  /**
   * If true, the tooltip will have a fixed width of 280px.
   * If false or undefined, the tooltip will have a max-width of 280px and no minimum width.
   */
  minWidth?: boolean
  /**
   * Class name to be applied to the tooltip wrapper.
   * Useful for custom styling.
   */
  className?: string
}

/**
 * Render a label that will open a tooltip box when hovered/focused.
 * Both label and content can be any ReactNode.
 *
 * This component is a wrapper around react-tooltip.
 */
export const Tooltip = forwardRef<TooltipRefProps, TooltipProps>(
  (
    {
      label,
      content,
      direction = "top",
      minWidth = false,
      id,
      className,
      "aria-label": ariaLabel,
    },
    ref,
  ): JSX.Element => {
    const generatedId = useId()
    const tooltipId = id ?? generatedId
    const isControlled = ref != null
    const anchorRef = useRef<HTMLSpanElement>(null)
    const tooltipRef = useRef<TooltipRefProps>(null)
    // the ref passed keeps controlling the tooltip through `open` and `close`
    useImperativeHandle(ref, () => tooltipRef.current as TooltipRefProps)
    const hasFocusableLabel = useHasFocusableChild(anchorRef, label)

    return (
      <>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: the anchor only follows the focus of its label, which is the interactive element */}
        <span
          ref={anchorRef}
          aria-description={getInnerText(content)}
          data-tooltip-id={tooltipId}
          className={cn(
            "cursor-pointer",
            // the same focus ring as links and buttons
            "rounded focus-visible:outline-solid focus-visible:outline-2 outline-offset-2 outline-primary",
            className,
          )}
          tabIndex={getAnchorTabIndex(isControlled, hasFocusableLabel)}
          {...getAnchorNameProps(ariaLabel, hasFocusableLabel)}
          // `onFocus` and `onBlur` also catch the focus of a focusable label,
          // which react-tooltip does not see on the anchor
          onFocus={() => {
            if (!isControlled) {
              tooltipRef.current?.open()
            }
          }}
          onBlur={(event) => {
            if (isControlled || isFocusStillWithin(event)) {
              return
            }
            tooltipRef.current?.close()
          }}
        >
          {label}
        </span>
        <ReactTooltip
          id={tooltipId}
          ref={tooltipRef}
          place={direction}
          clickable
          imperativeModeOnly={isControlled}
          // the focus is handled on the anchor, see above
          openEvents={{ mouseover: true }}
          closeEvents={{ mouseout: true }}
          globalCloseEvents={{ escape: true }}
          // Position strategy fixed to avoid issues with overflow hidden parents
          positionStrategy="fixed"
          // We are using our own styles, by applying tailwind classes
          // https://react-tooltip.com/docs/examples/styling#base-styles
          disableStyleInjection
          className={cn("rounded bg-black text-white px-4 py-3 text-sm w-max", {
            "max-w-[280px]": !minWidth,
            "min-w-[280px]": minWidth,
          })}
          classNameArrow={cn("w-2 h-2", {
            "rotate-45": direction.includes("top"),
            "rotate-225": direction.includes("bottom"),
          })}
        >
          {content}
        </ReactTooltip>
      </>
    )
  },
)

Tooltip.displayName = "Tooltip"

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[contenteditable=true]",
  '[tabindex]:not([tabindex="-1"])',
].join(", ")

/**
 * Whether the label holds an element that already takes the focus, such as a
 * button: the label then needs no Tab stop of its own.
 */
function useHasFocusableChild(
  anchorRef: React.RefObject<HTMLElement | null>,
  label: ReactNode,
): boolean {
  const [hasFocusableChild, setHasFocusableChild] = useState(false)
  // the label is what can add or remove a focusable element
  useLayoutEffect(() => {
    setHasFocusableChild(
      anchorRef.current?.querySelector(FOCUSABLE_SELECTOR) != null,
    )
  }, [label])
  return hasFocusableChild
}

/**
 * The anchor takes the focus only when nothing in the label does, and only
 * when the tooltip is not controlled through a ref.
 */
function getAnchorTabIndex(
  isControlled: boolean,
  hasFocusableLabel: boolean,
): 0 | undefined {
  if (isControlled || hasFocusableLabel) {
    return undefined
  }
  return 0
}

/**
 * The focus moved from one element of the anchor to another one of it.
 */
function isFocusStillWithin(event: React.FocusEvent<HTMLElement>): boolean {
  const next = event.relatedTarget
  return next instanceof Node && event.currentTarget.contains(next)
}

/**
 * Names the anchor when it takes the focus itself. A name is not allowed on a
 * plain `span`, so the anchor is announced as a button.
 */
function getAnchorNameProps(
  ariaLabel: string | undefined,
  hasFocusableLabel: boolean,
): { role?: "button"; "aria-label"?: string } {
  if (ariaLabel == null || hasFocusableLabel) {
    return {}
  }
  return { role: "button", "aria-label": ariaLabel }
}
