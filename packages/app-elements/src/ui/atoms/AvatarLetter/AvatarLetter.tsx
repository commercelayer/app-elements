import classNames from "classnames"
import { type JSX, useMemo } from "react"
import { getDeterministicValue, getInitials } from "#utils/text"
import { getWhiteContrastRatio, BG_COLORS } from "./colors"

export interface AvatarLetterProps {
  /**
   * Text to be used to generate initials
   */
  text: string
  /**
   * Size variant (medium: 36px, large: 42px)
   * @default 'large'
   */
  size?: "medium" | "large"
  /**
   * CSS class name
   */
  className?: string
  style?: React.CSSProperties
  children?: (values: {
    initials: string
    backgroundColor: string
    textColor: string
  }) => JSX.Element
}

/**
 * This component can be used to show a profile picture without being forced to use an image.
 *
 * It takes the text and renders the initials with a background.
 * <span type="info" title="Background color">Given the same text, the background color will be always the same.</span>
 */
export function AvatarLetter({
  text,
  size = "large",
  className,
  style,
  children,
  ...rest
}: AvatarLetterProps): JSX.Element {
  const initials = useMemo(() => getInitials(text), [text])
  const backgroundColor = useMemo(
    () => getDeterministicValue(text, BG_COLORS) ?? "#FFFFFF",
    [text],
  )
  // White initials only where white clears WCAG AA (4.5:1) against the background;
  // on the three pastel backgrounds white is unreadable, so use gray-800 (#282929)
  // there to keep the initials readable while preserving the palette (#1427).
  const textColor = useMemo(
    () => (getWhiteContrastRatio(backgroundColor) >= 4.5 ? "white" : "#282929"),
    [backgroundColor],
  )

  if (children != null) {
    return children({
      initials,
      backgroundColor,
      textColor,
    })
  }

  return (
    <div
      className={classNames(
        className,
        "rounded-full",
        "flex items-center justify-center",
        "font-bold",
        {
          // `min-*` as in `Avatar`: without it the circle is squashed when used
          // as a flex child next to text that wants the room. The initials shrink
          // with the circle, so the two sizes keep the same proportions
          "min-w-[36px] min-h-[36px] w-[36px] h-[36px] text-2xs":
            size === "medium",
          "min-w-[42px] min-h-[42px] w-[42px] h-[42px] text-sm":
            size === "large",
        },
      )}
      style={{
        backgroundColor,
        color: textColor,
        ...style,
      }}
      {...rest}
    >
      {initials}
    </div>
  )
}

AvatarLetter.displayName = "AvatarLetter"
