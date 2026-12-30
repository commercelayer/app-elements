import { createContext, useContext } from "react"

/**
 * `true` inside a `Section` with a title: its title is an `<h2>`, so a heading
 * in its content comes next at `<h3>`. Its own module, as `listContext` is, so
 * that a component does not have to import the `Section` that wraps it.
 */
export const SectionTitleContext = createContext(false)

export type HeadingTag = "h2" | "h3" | "h4"

/**
 * The heading tag that follows the nearest titled `Section`: `h3` inside one,
 * `h2` otherwise, the page title being the `h1`.
 */
export function useNextHeadingTag(): HeadingTag {
  const isInTitledSection = useContext(SectionTitleContext)
  if (isInTitledSection) {
    return "h3"
  }
  return "h2"
}
