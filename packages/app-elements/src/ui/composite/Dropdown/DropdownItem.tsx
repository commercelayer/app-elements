import cn from "classnames"
import { type FC, useMemo } from "react"
import { Badge } from "#ui/atoms/Badge"
import { Icon, type IconProps } from "#ui/atoms/Icon/Icon"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import { enforceAllowedTags } from "#utils/htmltags"

export type DropdownItemVariant = "danger"

export type DropdownItemProps = React.HTMLAttributes<HTMLElement> & {
  label: string
  info?: string
  /**
   * A grey badge at the end of the item, for a state of what it points to, such as
   * "Expired". It is read after the label by assistive technologies.
   */
  badge?: string
  icon?: IconProps["name"] | "keep-space"
  /**
   * Makes the item checkable. `true` shows a check mark in the icon slot,
   * `false` keeps the slot empty so checked and unchecked labels stay aligned.
   * It takes the place of `icon`.
   *
   * The item is announced as a `menuitemcheckbox`; pass `role="menuitemradio"`
   * for a choice where only one item can be checked at a time.
   */
  checked?: boolean
  /**
   * Color of the label and the icon. `danger` is for actions that remove or
   * cancel something, like Delete or Cancel. Without it the item is black.
   */
  variant?: DropdownItemVariant
} & (
    | {
        /**
         * render the component as anchor tag
         */
        href: string
        target?: string
      }
    | {
        href?: never
        disabled?: boolean
      }
  )

/**
 * Render a dropdown item to be used inside a `Dropdown` component.
 * By default the component renders as a `button` tag, but you can provide an `href` prop to render it as an `a` tag.
 * When no `href` or `onClick` is provided, the component still renders as `button` tag to prevent the dropdown to be closed when clicked.
 */
export const DropdownItem = withSkeletonTemplate<DropdownItemProps>(
  ({
    label,
    info,
    badge,
    icon: iconProp,
    checked,
    variant,
    isLoading,
    delayMs,
    href,
    className,
    onClick,
    ...rest
  }) => {
    const JsxTag = useMemo(
      () =>
        enforceAllowedTags({
          tag: href != null ? "a" : "button",
          allowedTags: ["a", "button"],
          defaultTag: "button",
        }),
      [href, onClick],
    )

    const isDisabled = Boolean("disabled" in rest && rest.disabled)
    const isCheckable = checked != null
    const icon = isCheckable ? (checked ? "check" : "keep-space") : iconProp

    return (
      <JsxTag
        // an item of the `Dropdown` menu, reached with the arrow keys rather
        // than with Tab
        tabIndex={-1}
        {...getItemRoleProps(checked)}
        {...rest}
        onClick={(e) => {
          if (!isDisabled) {
            onClick?.(e)
          }
        }}
        href={href}
        className={cn(
          "w-[calc(100%-1rem)]  bg-white",
          getTextColorClassName(variant),
          "py-1.5 pl-2.5 mx-2 text-sm font-medium flex items-center focus-ring-inset",
          {
            "pr-8": info == null && badge == null,
            "min-w-[170px] pr-6": info != null || badge != null,
          },
          className,
          {
            // `focus-visible`, not `focus`: the highlight follows the keyboard,
            // and a mouse click leaves nothing behind in a menu that stays open
            "hover:bg-gray-100 hover:rounded cursor-pointer focus-visible:bg-gray-100 focus-visible:rounded group":
              onClick != null || href != null,
            "cursor-default": onClick == null && href == null,
            "opacity-50 pointer-events-none": isDisabled,
          },
        )}
        aria-label={badge != null ? `${label}, ${badge}` : label}
      >
        {icon != null ? (
          <div className="mr-2">
            {icon === "keep-space" ? (
              <FakeIcon /> // keep the gap as if there was an icon
            ) : (
              <Icon name={icon} size={16} weight="regular" />
            )}
          </div>
        ) : null}

        <span
          className="text-ellipsis overflow-hidden whitespace-nowrap"
          title={label}
        >
          {label}
        </span>
        {info != null && (
          <span className="ml-auto pl-1 text-xs text-gray-500 font-semibold group-hover:text-gray-600">
            {info}
          </span>
        )}
        {badge != null && (
          <Badge
            variant="secondary"
            className={cn("shrink-0", info == null ? "ml-auto" : "ml-2")}
            aria-hidden
          >
            {badge}
          </Badge>
        )}
      </JsxTag>
    )
  },
)
DropdownItem.displayName = "DropdownItem"

/**
 * A checkable item is a `menuitemcheckbox` with its state, any other item a
 * `menuitem`. A `role` passed to the item takes their place.
 */
function getItemRoleProps(checked: boolean | undefined): {
  role: "menuitem" | "menuitemcheckbox"
  "aria-checked"?: boolean
} {
  if (checked == null) {
    return { role: "menuitem" }
  }
  return { role: "menuitemcheckbox", "aria-checked": checked }
}

/**
 * The color of the label, which the icon inherits. Danger uses `red-700`, as
 * `Text` does: the base red is below 4.5:1 on white.
 */
function getTextColorClassName(
  variant: DropdownItemVariant | undefined,
): string {
  if (variant === "danger") {
    return "text-red-700!"
  }

  return "text-black!"
}

const FakeIcon: FC = () => {
  return <div className="w-[16px]" />
}
