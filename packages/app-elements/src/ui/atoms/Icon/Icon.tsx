import { type ComponentPropsWithRef, useMemo } from "react"
import { iconMapping } from "./icons"

type IconWeight = "regular" | "bold" | "light" | "fill"

export interface IconProps extends ComponentPropsWithRef<"svg"> {
  /**
   * Name of the icon to display
   */
  name: keyof typeof iconMapping
  /**
   * Size in CSS units or a number of pixels.
   */
  size?: string | number
  /**
   * Weight of the icon
   */
  weight?: IconWeight
  /**
   * Name of the icon, for an icon that is the only content and carries meaning.
   * Without it the icon is decorative and hidden from assistive technology.
   */
  label?: string
}

/** `app-elements` provides a subset of [Phosphor Icons](https://phosphoricons.com/) out-of-the-box. */
export const Icon: React.FC<IconProps> = ({ name, label, ...rest }) => {
  const IconSvg = useMemo(() => iconMapping[name], [iconMapping, name])

  return <IconSvg {...getIconA11yProps(label)} {...rest} />
}

Icon.displayName = "Icon"

/**
 * A labelled icon is an image with that name, any other icon is decorative.
 */
function getIconA11yProps(
  label: string | undefined,
): { "aria-hidden": true } | { role: "img"; "aria-label": string } {
  if (label == null || label === "") {
    return { "aria-hidden": true }
  }
  return { role: "img", "aria-label": label }
}
