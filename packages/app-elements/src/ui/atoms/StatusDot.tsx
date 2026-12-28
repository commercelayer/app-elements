import cn from "classnames"
import type { JSX } from "react"

type DotVariant = "success" | "danger" | "warning"

export interface StatusDotProps {
  variant: DotVariant
}

const variantCss: Record<DotVariant, string> = {
  warning: "bg-orange-800",
  danger: "bg-red-700",
  success: "bg-green-700",
}

/**
 * @deprecated No dashboard app uses it: a status is shown as a badge, with
 * `ResourceStatusBadge` for a resource's display status or `Badge` otherwise.
 * It will be removed in a future major release.
 */
export function StatusDot({ variant, ...rest }: StatusDotProps): JSX.Element {
  return (
    <div
      className={cn([variantCss[variant], "w-2 h-2 rounded-full"])}
      {...rest}
    />
  )
}

StatusDot.displayName = "StatusDot"
