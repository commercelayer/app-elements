import { CaretDownIcon, DotsThreeCircleIcon } from "@phosphor-icons/react"
import cn from "classnames"
import {
  Children,
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useClickAway } from "#hooks/useClickAway"
import { useOnBlurFromContainer } from "#hooks/useOnBlurFromContainer"
import { t } from "#providers/i18n"
import { Button } from "#ui/atoms/Button"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import type { DropdownMenuProps } from "#ui/composite/Dropdown/DropdownMenu"
import { isSpecificJsxTag, isSpecificReactComponent } from "#utils/children"
import { DropdownMenu } from "./DropdownMenu"

export interface DropdownProps
  extends Pick<DropdownMenuProps, "menuHeader" | "menuPosition" | "menuWidth"> {
  /** The trigger for the dropdown menu. Can be a JSX Element or simply a `string`. */
  dropdownLabel?: React.ReactNode
  /** List of links and actions. You can use a combination of `DropdownItem` and `DropdownDivider` components. */
  dropdownItems: React.ReactNode
  /** Additional class name for the dropdown container. */
  className?: string
  /**
   * Set to `false` to keep the menu open when an item is clicked, for menus
   * where the user picks several things in a row (checkable items). The menu
   * then closes on click-away, on blur, or on `Escape`.
   * @default true
   */
  closeOnItemClick?: boolean
  /**
   * Called with `true` when the menu opens and with `false` when it closes,
   * whatever closed it: the trigger, an item click, a click away, a blur or
   * `Escape`. Use it to act once the user has seen the menu, such as marking
   * its entries as read.
   */
  onOpenChange?: (isOpen: boolean) => void
}

/**
 * Dropdown is toggleable, contextual overlay for displaying lists of links and actions.
 *
 * There are 2 components for rendering the list you can pass to the `dropdownItems` prop:
 * - `DropdownItem`: The trigger that handles dropdown selection.
 * - `DropdownDivider`: A visual separator for dropdown items.
 *
 * With `DropdownItem`s the popup is a menu: it opens on its first item (on its
 * last one with the up arrow on the trigger), the arrow keys, Home and End move
 * between the items, Escape closes it and sends the focus back to the trigger.
 * Any other content, such as links and text, makes a plain popup reached with Tab.
 */
export const Dropdown = withSkeletonTemplate<DropdownProps>(
  ({
    dropdownLabel = <DotsThreeCircleIcon size={32} />,
    menuHeader,
    dropdownItems,
    menuPosition = "bottom-right",
    menuWidth,
    className,
    closeOnItemClick = true,
    onOpenChange,
  }) => {
    const [isExpanded, setIsExpanded] = useState(false)
    const generatedTriggerId = useId()
    const triggerId = getTriggerId(dropdownLabel, generatedTriggerId)
    const menuId = useId()
    // a popup with items is a menu; one with other content, such as links and
    // text, is a plain popup, with no menu role and no arrow keys
    const [isMenu, setIsMenu] = useState(false)
    // which item takes the focus when the menu opens: the last one after the
    // up arrow on the trigger, the first one otherwise
    const focusOnOpen = useRef<MenuEdge>("first")

    useLayoutEffect(() => {
      if (!isExpanded) {
        setIsMenu(false)
        return
      }
      const menu = document.getElementById(menuId)
      setIsMenu(menu != null && getMenuItems(menu).length > 0)
    }, [isExpanded, menuId])

    // once the popup is a menu, the focus moves into it
    useLayoutEffect(() => {
      if (!isExpanded || !isMenu) {
        return
      }
      const menu = document.getElementById(menuId)
      if (menu == null) {
        return
      }
      const items = getMenuItems(menu)
      items[getEdgeIndex(focusOnOpen.current, items.length)]?.focus({
        preventScroll: true,
      })
      focusOnOpen.current = "first"
    }, [isExpanded, isMenu, menuId])

    // Reports actual changes only: `close` also runs on a blur while the menu
    // is already closed, and a mount (or its Strict Mode replay) opens nothing.
    const reportedIsExpanded = useRef(isExpanded)
    useEffect(() => {
      if (reportedIsExpanded.current === isExpanded) {
        return
      }
      reportedIsExpanded.current = isExpanded
      onOpenChange?.(isExpanded)
    }, [isExpanded, onOpenChange])

    function toggle(): void {
      setIsExpanded(!isExpanded)
    }

    function close(): void {
      setIsExpanded(false)
    }

    function focusTrigger(): void {
      document.getElementById(triggerId)?.focus({ preventScroll: true })
    }

    // the down and up arrows on the trigger open the menu on its first or last
    // item, as Enter and Space do on its first one
    const openWithArrows = (e: React.KeyboardEvent<HTMLElement>): void => {
      const edge = getEdgeFromArrow(e.key)
      if (edge == null) {
        return
      }
      e.preventDefault()
      focusOnOpen.current = edge
      if (!isExpanded) {
        setIsExpanded(true)
        return
      }
      const menu = document.getElementById(menuId)
      if (menu == null) {
        return
      }
      const items = getMenuItems(menu)
      items[getEdgeIndex(edge, items.length)]?.focus({ preventScroll: true })
      focusOnOpen.current = "first"
    }

    // Up and Down move between the items, wrapping around, Home and End go to
    // the first and the last one. Keys on anything else in the menu, such as a
    // drag handle, are left to it.
    const moveWithArrows = (e: React.KeyboardEvent<HTMLElement>): void => {
      if (e.defaultPrevented) {
        return
      }
      const items = getMenuItems(e.currentTarget)
      const current = items.indexOf(e.target as HTMLElement)
      if (current === -1) {
        return
      }
      const next = getNextItemIndex(e.key, current, items.length)
      if (next == null) {
        return
      }
      e.preventDefault()
      items[next]?.focus({ preventScroll: true })
    }

    const clickAwayRef = useClickAway(close)

    const closeDropdownMenuIfButtonClicked = (
      e: React.MouseEvent<HTMLElement>,
    ): void => {
      const target = e.target as HTMLElement
      if (closeOnItemClick && target.closest("button")) {
        close()
        // the item unmounts with the menu: the focus goes back to the
        // trigger, rather than falling to `body`
        focusTrigger()
      }
    }

    // Escape closes the menu and sends focus back to the trigger, where the
    // user was. Left to the document listener of `useClickAway`, the menu would
    // close with focus on the item it unmounts, and focus would fall to `body`.
    const closeOnEscape = (e: React.KeyboardEvent<HTMLElement>): void => {
      // `defaultPrevented`: something inside the menu already used this Escape,
      // such as a drag it cancelled, and the menu stays open
      if (!isExpanded || e.key !== "Escape" || e.defaultPrevented) {
        return
      }
      e.stopPropagation()
      close()
      focusTrigger()
    }

    const handleBlur = useOnBlurFromContainer(close)

    const dropdownButton = useMemo(() => {
      if (
        isSpecificReactComponent(dropdownLabel, [/^Button$/]) ||
        isSpecificJsxTag(dropdownLabel, ["button"])
      ) {
        const labelProps = dropdownLabel.props as {
          onKeyDown?: React.KeyboardEventHandler<HTMLElement>
        }
        return cloneElement(dropdownLabel, {
          id: triggerId,
          "aria-haspopup": "menu",
          "aria-expanded": isExpanded,
          "aria-controls": getControlsId(isExpanded, menuId),
          onClick: () => {
            toggle()
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
            labelProps.onKeyDown?.(e)
            openWithArrows(e)
          },
        } as React.HTMLAttributes<HTMLElement>)
      }

      return (
        <Button
          id={triggerId}
          variant="link"
          aria-haspopup="menu"
          aria-expanded={isExpanded}
          aria-controls={getControlsId(isExpanded, menuId)}
          onKeyDown={openWithArrows}
          // an icon-only trigger has no name of its own; a string names itself
          aria-label={
            typeof dropdownLabel === "string"
              ? undefined
              : t("common.more_actions")
          }
          className={cn("m-0 p-0 align-top", {
            "text-gray-500!": typeof dropdownLabel !== "string",
            "no-underline! hover:underline!": typeof dropdownLabel === "string",
          })}
          onClick={() => {
            toggle()
          }}
        >
          {dropdownLabel}
          {typeof dropdownLabel === "string" ? (
            <CaretDownIcon
              className="inline-block ml-1 -mt-0.5"
              weight="bold"
            />
          ) : null}
        </Button>
      )
    }, [dropdownLabel, isExpanded, triggerId, menuId])

    if (Children.count(dropdownItems) === 0) {
      return null
    }

    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: Need to handle onBlur to close the dropdown
      <div
        ref={isExpanded ? clickAwayRef : undefined}
        onBlur={handleBlur}
        onKeyDown={closeOnEscape}
        className={cn("relative", className)}
      >
        {dropdownButton}
        {isExpanded && (
          // biome-ignore lint/a11y/noStaticElementInteractions: Using click handler to close the dropdown
          // biome-ignore lint/a11y/useKeyWithClickEvents: Using click handler to close the dropdown
          <div
            className={cn("absolute z-30", {
              "top-full mt-2 right-0": menuPosition === "bottom-right",
              "top-full mt-2 left-0": menuPosition === "bottom-left",
              "bottom-full mb-2 right-0": menuPosition === "top-right",
              "bottom-full mb-2 left-0": menuPosition === "top-left",
            })}
            onClick={closeDropdownMenuIfButtonClicked}
          >
            <DropdownMenu
              id={menuId}
              {...getMenuProps(isMenu, triggerId)}
              onKeyDown={moveWithArrows}
              menuHeader={menuHeader}
              menuPosition={menuPosition}
              parentElementRef={clickAwayRef}
              menuWidth={menuWidth}
            >
              {dropdownItems}
            </DropdownMenu>
          </div>
        )}
      </div>
    )
  },
)

Dropdown.displayName = "Dropdown"

type MenuEdge = "first" | "last"

/**
 * The items of the menu, in order, leaving out the disabled ones and those of
 * a menu nested inside it.
 */
function getMenuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(
    menu.querySelectorAll<HTMLElement>(
      '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
    ),
  ).filter(
    (item) =>
      !item.matches(":disabled, [aria-disabled=true]") &&
      item.parentElement?.closest("[data-dropdown-menu]") ===
        menu.closest("[data-dropdown-menu]"),
  )
}

/**
 * The trigger keeps the id of a label that has one.
 */
function getTriggerId(label: React.ReactNode, generatedId: string): string {
  if (
    label != null &&
    typeof label === "object" &&
    "props" in label &&
    typeof (label.props as { id?: unknown }).id === "string"
  ) {
    return (label.props as { id: string }).id
  }
  return generatedId
}

/**
 * The trigger points to the menu only while the menu is there.
 */
function getControlsId(
  isExpanded: boolean,
  menuId: string,
): string | undefined {
  if (!isExpanded) {
    return undefined
  }
  return menuId
}

/**
 * A menu is named by its trigger.
 */
function getMenuProps(
  isMenu: boolean,
  triggerId: string,
): { role?: "menu"; "aria-labelledby"?: string } {
  if (!isMenu) {
    return {}
  }
  return { role: "menu", "aria-labelledby": triggerId }
}

function getEdgeFromArrow(key: string): MenuEdge | undefined {
  if (key === "ArrowDown") {
    return "first"
  }
  if (key === "ArrowUp") {
    return "last"
  }
  return undefined
}

function getEdgeIndex(edge: MenuEdge, length: number): number {
  if (edge === "last") {
    return length - 1
  }
  return 0
}

function getNextItemIndex(
  key: string,
  current: number,
  length: number,
): number | undefined {
  switch (key) {
    case "ArrowDown":
      return (current + 1) % length
    case "ArrowUp":
      return (current - 1 + length) % length
    case "Home":
      return 0
    case "End":
      return length - 1
    default:
      return undefined
  }
}
