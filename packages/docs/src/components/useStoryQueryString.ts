import { useEffect, useState } from "react"

/** Params Storybook puts in the story iframe's url, which must survive. */
const storybookParams = ["id", "viewMode", "args", "globals"]

/**
 * The filters' query string, kept in the story iframe's url as an app keeps it
 * in its own: `useResourceFilters` reads `window.location.search`, so state
 * alone would leave `FilteredTable` and `sdkFilters` unfiltered.
 *
 * Storybook's own params stay in the url, and the filters are dropped when the
 * story unmounts, so they do not leak into the next story.
 */
export function useStoryQueryString(): [string, (queryString: string) => void] {
  const [, rerender] = useState(0)

  useEffect(() => () => replaceFilters(""), [])

  const current = new URLSearchParams(window.location.search)
  for (const key of storybookParams) {
    current.delete(key)
  }

  return [
    current.toString(),
    (queryString) => {
      replaceFilters(queryString)
      rerender((n) => n + 1)
    },
  ]
}

function replaceFilters(queryString: string): void {
  const next = new URLSearchParams(queryString)
  const current = new URLSearchParams(window.location.search)
  for (const key of storybookParams) {
    const value = current.get(key)
    if (value != null) {
      next.set(key, value)
    }
  }
  window.history.replaceState(window.history.state, "", `?${next.toString()}`)
}
