import cn from "classnames"
import {
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useId,
  useState,
} from "react"
import { Icon } from "#ui/atoms/Icon"

type HeadingLevel = 2 | 3 | 4 | 5 | 6

export interface AccordionProps {
  /**
   * Use `<Accordion.Item>` components as children.
   */
  children?: ReactNode
  /**
   * The level of the heading that wraps each item's header, so the items can be
   * reached by heading navigation. Pick the level below the title of the
   * section the accordion is in.
   * @default 3
   */
  headingLevel?: HeadingLevel
  /**
   * CSS class name
   */
  className?: string
}

export interface AccordionItemProps {
  /**
   * Always visible: clicking it opens or closes the item. It is rendered inside
   * a `<button>`, so it must hold phrasing content only (`<span>`, not `<div>`)
   * and no interactive elements.
   */
  header: ReactNode
  /**
   * Shown only while the item is open.
   */
  children?: ReactNode
  /**
   * Whether the item starts open.
   * @default false
   */
  defaultOpen?: boolean
  /**
   * Set it to `false` for an item that is always open: its header is a plain
   * heading, with no button and no chevron, and `defaultOpen` is ignored.
   * @default true
   */
  collapsible?: boolean
}

const HeadingLevelContext = createContext<HeadingLevel>(3)

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
}

/**
 * A list of items that each expand to show their content. Items are
 * independent: opening one does not close the others.
 */
function Accordion({
  children,
  headingLevel = 3,
  className,
}: AccordionProps): JSX.Element {
  return (
    <HeadingLevelContext.Provider value={headingLevel}>
      <div
        data-testid="accordion"
        className={cn("bg-gray-50 rounded px-6 text-sm", className)}
      >
        {children}
      </div>
    </HeadingLevelContext.Provider>
  )
}

function AccordionItem({
  collapsible = true,
  ...props
}: AccordionItemProps): JSX.Element {
  return collapsible ? (
    <CollapsibleItem {...props} />
  ) : (
    <StaticItem {...props} />
  )
}

const itemClassName =
  "py-6 border-t border-dashed border-gray-200 first:border-t-0"

function StaticItem({
  header,
  children,
}: Omit<AccordionItemProps, "collapsible">): JSX.Element {
  const headingLevel = useContext(HeadingLevelContext)
  const Heading = `h${headingLevel}` as const

  return (
    <div className={itemClassName}>
      <Heading className="block">{header}</Heading>
      <div className="pt-4">{children}</div>
    </div>
  )
}

function CollapsibleItem({
  header,
  children,
  defaultOpen = false,
}: Omit<AccordionItemProps, "collapsible">): JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  // open and done animating: only then the content may overflow the item
  const [isSettled, setIsSettled] = useState(defaultOpen)
  const headingLevel = useContext(HeadingLevelContext)
  const Heading = `h${headingLevel}` as const
  const id = useId()
  const contentId = `${id}-content`

  return (
    <div className={itemClassName}>
      <Heading>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="w-full flex items-center justify-between gap-4 text-left focus-visible:outline-offset-4"
          onClick={() => {
            const willOpen = !isOpen
            setIsOpen(willOpen)
            // with reduced motion there is no transition to wait for
            setIsSettled(willOpen && prefersReducedMotion())
          }}
        >
          <span className="block min-w-0 flex-1">{header}</span>
          <Icon
            name="caretDown"
            size={16}
            className={cn(
              "shrink-0 text-gray-500 transition-transform duration-300 ease-in-out motion-reduce:transition-none",
              { "rotate-180": isOpen },
            )}
            aria-hidden="true"
          />
        </button>
      </Heading>
      {/* Kept in the DOM while closed, so `aria-controls` always points to it
          and the content keeps its state between toggles. Not a `region`:
          every item can be open at once, and a landmark per item would crowd
          the landmarks list.
          The height animates from `0fr` to `1fr` rows, the only way to reach
          the content's own height in CSS alone. `visibility` stands in for
          `hidden`, which cannot animate: it flips at the end of the closing
          transition, and while hidden it still keeps the content out of the
          tab order and the accessibility tree.
          The content is clipped only while closed or moving: once open it may
          overflow the item, so a dropdown menu inside it is not cut off. */}
      <div
        className="grid transition-[grid-template-rows,visibility] duration-300 ease-in-out motion-reduce:transition-none"
        style={{
          gridTemplateRows: isOpen ? "1fr" : "0fr",
          visibility: isOpen ? "visible" : "hidden",
        }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && isOpen) {
            setIsSettled(true)
          }
        }}
      >
        <div className={cn("min-h-0", { "overflow-hidden": !isSettled })}>
          <div id={contentId} className="pt-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

AccordionItem.displayName = "Accordion.Item"
Accordion.Item = AccordionItem
Accordion.displayName = "Accordion"

export { Accordion }
