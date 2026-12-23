import cn from "classnames"
import type { JSX, ReactNode } from "react"
import { Icon, type IconProps } from "./Icon"

export interface HintProps {
  id?: string
  icon?: IconProps["name"]
  className?: string
  children: ReactNode
}

export function Hint({
  icon,
  className,
  children,
  ...rest
}: HintProps): JSX.Element {
  return (
    <div className={cn("flex gap-1 items-start", className)} {...rest}>
      {icon != null && <Icon name={icon} size={20} className="shrink-0" />}
      <div className="text-xs text-gray-500">{children}</div>
    </div>
  )
}

Hint.displayName = "Hint"
