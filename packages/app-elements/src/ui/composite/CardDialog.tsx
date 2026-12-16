import { XIcon } from "@phosphor-icons/react"
import cn from "classnames"
import { Children, type JSX } from "react"
import { t } from "#providers/i18n"
import { Card } from "#ui/atoms/Card"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import { Text } from "#ui/atoms/Text"
import { ListItem } from "#ui/composite/ListItem"

export interface CardDialogProps {
  /**
   * Card title
   */
  title: string
  /**
   * Card subtible
   */
  subtitle?: string
  /**
   * This text is displayed in the card header on the right
   */
  rightContent?: React.ReactNode
  /**
   * Card icon
   */
  icon?: JSX.Element
  /**
   * When defined, this will show a close button on the right
   */
  onClose?: () => void
  /**
   * Names the close button, for screen readers and as the text shown on
   * hover. Use it when the button does more than closing, like removing
   * something. Without it the button is named "Close" and shows nothing on
   * hover.
   */
  closeLabel?: string
  /**
   * The content of the card dialog.
   **/
  children?: React.ReactNode
  /**
   * Card footer
   */
  footer?: React.ReactNode
}

const CloseButton: React.FC<{
  onClick: React.EventHandler<any>
  label?: string
}> = ({ onClick, label }) => (
  <button
    type="button"
    aria-label={label ?? t("common.close")}
    title={label}
    onClick={onClick}
    className="bg-gray-100 text-gray-400 rounded-full p-1.5"
  >
    <XIcon size={12} />
  </button>
)

export const CardDialog = withSkeletonTemplate<CardDialogProps>(
  ({
    icon,
    title,
    subtitle,
    onClose,
    closeLabel,
    rightContent,
    children,
    footer,
    ...rest
  }) => {
    const hasChildren = Children.toArray(children).length > 0
    return (
      <Card {...rest} overflow="visible" footer={footer}>
        <ListItem
          alignItems="top"
          padding="y"
          borderStyle="none"
          className="py-0!"
          icon={icon}
        >
          <div>
            <ListItem
              borderStyle={hasChildren ? undefined : "none"}
              padding="y"
              className={cn("pt-0", { "pb-0": !hasChildren })}
              alignItems="top"
            >
              <div>
                <Text size="regular" weight="bold">
                  {title}
                </Text>
                {subtitle != null && (
                  <Text size="small" tag="div" variant="info" weight="medium">
                    {subtitle}
                  </Text>
                )}
              </div>
              {rightContent != null && rightContent}
            </ListItem>
            {children}
          </div>
          {onClose != null && (
            <CloseButton onClick={onClose} label={closeLabel} />
          )}
        </ListItem>
      </Card>
    )
  },
)

CardDialog.displayName = "CardDialog"
