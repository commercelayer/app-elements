import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"
import cn from "classnames"
import type { JSX } from "react"
import { t } from "#providers/i18n"
import { makeSomeAdjacentPages } from "#utils/pagination"

export interface PaginationProps {
  /**
   * CSS classes
   */
  className?: string
  /**
   * You might want to set this as `true` on page change when new page is loading
   */
  isDisabled?: boolean
  /**
   * the number of the current/active page
   */
  currentPage: number
  /**
   * Callback invoked when a different page button is clicked
   */
  onChangePageRequest: (pageNumber: number) => void
  /**
   * Total number of pages
   */
  pageCount: number
}

function Pagination({
  className,
  currentPage,
  isDisabled,
  onChangePageRequest,
  pageCount,
  ...rest
}: PaginationProps): JSX.Element | null {
  const nextPages = makeSomeAdjacentPages({
    currentPage,
    // we want to show always 3 buttons, so on first page we need 2 next pages
    adjacentPagesCount: currentPage === 1 ? 2 : 1,
    pageCount,
    direction: "forward",
    excludeCurrentPage: true,
  })

  const prevPages = makeSomeAdjacentPages({
    currentPage,
    adjacentPagesCount: 1,
    pageCount,
    direction: "backward",
    excludeCurrentPage: true,
  })

  // hide pagination if is only 1 page
  if (nextPages.length === 0 && currentPage === 1) {
    return null
  }

  return (
    <nav
      aria-label={t("common.pagination")}
      className={cn([
        "flex gap-2",
        className,
        {
          "opacity-40 pointer-events-none touch-none": isDisabled,
        },
      ])}
      {...rest}
    >
      {currentPage > 1 ? (
        <PaginationButton
          data-testid="pagination-btn-back"
          aria-label={t("common.previous_page")}
          onClick={() => {
            onChangePageRequest(currentPage - 1)
          }}
        >
          <CaretLeftIcon />
        </PaginationButton>
      ) : null}

      {prevPages.map((p) => (
        <PaginationButton
          key={p}
          data-testid="pagination-btn"
          onClick={() => {
            onChangePageRequest(p)
          }}
        >
          {p}
        </PaginationButton>
      ))}

      <PaginationButton data-testid="pagination-btn" isActive>
        {currentPage}
      </PaginationButton>

      {nextPages.map((p) => {
        const isCurrentPage = p === currentPage
        return (
          <PaginationButton
            key={p}
            data-testid="pagination-btn"
            isActive={isCurrentPage}
            onClick={
              isCurrentPage
                ? undefined
                : () => {
                    onChangePageRequest(p)
                  }
            }
          >
            {p}
          </PaginationButton>
        )
      })}
      {currentPage < pageCount ? (
        <PaginationButton
          data-testid="pagination-btn-next"
          aria-label={t("common.next_page")}
          onClick={() => {
            onChangePageRequest(currentPage + 1)
          }}
        >
          <CaretRightIcon />
        </PaginationButton>
      ) : null}
    </nav>
  )
}

interface PaginationButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  isActive?: boolean
}

function PaginationButton({
  isActive = false,
  children,
  ...props
}: PaginationButtonProps): JSX.Element {
  return (
    <button
      {...props}
      aria-current={getAriaCurrent(isActive)}
      className={cn([
        "text-sm rounded w-[46px] h-[38px] flex items-center justify-center transition ease-in duration-200 hover:bg-gray-50",
        {
          "border-2 border-black text-black hover:bg-white font-medium":
            isActive,
          "border border-gray-100 text-gray-500": !isActive,
        },
      ])}
    >
      {children}
    </button>
  )
}

/** The current page is announced as such, not only drawn with a black border. */
function getAriaCurrent(isActive: boolean): "page" | undefined {
  if (isActive) {
    return "page"
  }
  return undefined
}

Pagination.displayName = "Pagination"

export { Pagination }
