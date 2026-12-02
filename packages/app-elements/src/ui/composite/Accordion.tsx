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
}

const HeadingLevelContext = createContext<HeadingLevel>(3)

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
        className={cn(
          "bg-gray-50 rounded md:rounded-md px-6 text-sm",
          className,
        )}
      >
        {children}
      </div>
    </HeadingLevelContext.Provider>
  )
}

function AccordionItem({
  header,
  children,
  defaultOpen = false,
}: AccordionItemProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const headingLevel = useContext(HeadingLevelContext)
  const Heading = `h${headingLevel}` as const
  const id = useId()
  const contentId = `${id}-content`

  return (
    <div className="py-6 border-t border-dashed border-gray-200 first:border-t-0">
      <Heading>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="w-full flex items-center justify-between gap-4 text-left focus-visible:outline-offset-4"
          onClick={() => {
            setIsOpen((open) => !open)
          }}
        >
          <span className="block min-w-0 flex-1">{header}</span>
          <Icon
            name={isOpen ? "caretUp" : "caretDown"}
            size={16}
            className="shrink-0 text-gray-500"
            aria-hidden="true"
          />
        </button>
      </Heading>
      {/* Kept in the DOM while closed, so `aria-controls` always points to it
          and the content keeps its state between toggles. Not a `region`:
          every item can be open at once, and a landmark per item would crowd
          the landmarks list. */}
      <div id={contentId} hidden={!isOpen} className="mt-4">
        {children}
      </div>
    </div>
  )
}

AccordionItem.displayName = "Accordion.Item"
Accordion.Item = AccordionItem
Accordion.displayName = "Accordion"

export { Accordion }
