import cn from "classnames"
import type { JSX, ReactNode } from "react"
import { useTranslation } from "#providers/i18n"

export interface DescriptionListItem {
  /** What the value is, shown above it. */
  label: ReactNode
  /**
   * The value. When `null`, `undefined` or an empty string, a light dash takes
   * its place, so lists of the same kind keep the same fields.
   */
  value?: ReactNode
  /**
   * Key for the item. Needed when `label` is not a string.
   */
  key?: string
}

export interface DescriptionListProps {
  /**
   * The items, two per row, left to right. A `null` item leaves its cell
   * empty, so the next one keeps its column. A row of two `null` items is
   * dropped.
   */
  items: Array<DescriptionListItem | null>
  /**
   * CSS class name
   */
  className?: string
}

/**
 * Label and value pairs in two columns, the label above its value and the
 * right column aligned to the right.
 */
export function DescriptionList({
  items,
  className,
}: DescriptionListProps): JSX.Element {
  const { t } = useTranslation()

  const cells = items.flatMap((item, index) =>
    item == null ? [] : [{ item, isRight: index % 2 === 1 }],
  )

  return (
    <dl
      data-testid="description-list"
      className={cn("grid grid-cols-2 gap-x-6 gap-y-4", className)}
    >
      {cells.map(({ item, isRight }) => {
        const isEmpty =
          item.value == null || item.value === "" || item.value === false
        return (
          <div
            key={
              item.key ?? (typeof item.label === "string" ? item.label : null)
            }
            // an explicit column keeps a cell in place when its sibling is
            // missing: a left cell always starts a new row
            className={cn("min-w-0 flex flex-col gap-0.5", {
              "col-start-1": !isRight,
              "col-start-2 items-end text-right": isRight,
            })}
          >
            <dt className="text-gray-500">{item.label}</dt>
            <dd
              className={cn("wrap-anywhere", {
                "font-semibold": !isEmpty,
                "text-gray-300": isEmpty,
              })}
            >
              {isEmpty ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{t("common.not_available")}</span>
                </>
              ) : (
                item.value
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

DescriptionList.displayName = "DescriptionList"
