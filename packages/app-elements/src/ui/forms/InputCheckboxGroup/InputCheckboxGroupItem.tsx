import cn from "classnames"
import { type ComponentProps, useId } from "react"
import { t } from "#providers/i18n"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import { ListItem } from "#ui/composite/ListItem"
import { InputCheckbox, type InputCheckboxProps } from "#ui/forms/InputCheckbox"
import { InputSpinner } from "#ui/forms/InputSpinner"

export interface InputCheckboxGroupOption
  extends Pick<
    InputCheckboxProps,
    "icon" | "checked" | "hideIconOnDesktop" | "checkedElement"
  > {
  /**
   * Input name, will be used to set the html name for checkbox and the quantity inputs.
   * If not provided, the value will be used instead.
   */
  name?: string
  /**
   * Item identifier, must be unique and will be used for the onChange callback.
   */
  value: string
  /**
   * Item content to be displayed in the central section of the row.
   */
  content: React.ReactNode
  /**
   * Quantity range to be used in the InputSpinner.
   * If not provided the quantity input spinner will not be displayed.
   */
  quantity?: {
    min: number
    max: number
  }
}

export interface Props
  extends InputCheckboxGroupOption,
    Pick<InputCheckboxProps, "checkboxPosition"> {
  /**
   * Callback triggered when the user checks/unchecks an option or changes the quantity.
   * New quantity is returned only if `quantity` is part of the option (`InputCheckboxGroupOption`).
   */
  onChange: (value: string, newQuantity?: number) => void
  /**
   * Quantity to be used as default value for the InputSpinner.
   */
  defaultQuantity?: number
}

/**
 * Internal component to render the single item of the InputCheckboxGroup.
 */
export const InputCheckboxGroupItem = withSkeletonTemplate<Props>(
  ({
    checked,
    value,
    name = value,
    onChange,
    content,
    quantity,
    defaultQuantity,
    hideIconOnDesktop,
    checkedElement,
    icon,
    checkboxPosition = "left",
  }) => {
    const contentId = useId()
    const quantityLabelId = useId()
    return (
      // Ensure the alternating and hover backgrounds apply to the entire row, including the checkedElement section if present
      <div className="odd:bg-gray-50">
        <ListItem
          alignItems="center"
          alignIcon="center"
          borderStyle="none"
          padding="none"
          className="relative rounded flex items-center gap-3 py-1.5 px-2 transition duration-300 ease-in-out hover:bg-gray-100"
          data-testid="InputCheckboxGroupItem"
        >
          {/* The checkbox is the row's only control: its label is stretched over the whole row, so a click anywhere on the row toggles it */}
          <InputCheckbox
            className="[&>label]:after:absolute [&>label]:after:inset-0"
            name={name}
            checked={checked}
            icon={icon}
            hideIconOnDesktop={hideIconOnDesktop}
            checkboxPosition={checkboxPosition}
            onChange={() => {
              onChange(value)
            }}
          >
            <div id={contentId}>{content}</div>
          </InputCheckbox>

          {quantity != null && (
            // positioned to sit above the stretched label
            <div className="relative">
              <span id={quantityLabelId} hidden>
                {t("common.quantity")}
              </span>
              <InputSpinner
                name={`${name}_quantity`}
                // the name is "Quantity" followed by the text of the row content
                aria-labelledby={`${quantityLabelId} ${contentId}`}
                defaultValue={defaultQuantity}
                min={quantity.min}
                max={quantity.max}
                disableKeyboard
                disabled={checked === false}
                onChange={(newQuantity) => {
                  onChange(value, newQuantity)
                }}
              />
            </div>
          )}
        </ListItem>
        {checkedElement != null && checked && (
          <div
            className={cn("pb-4", {
              "pr-3 pl-11": checkboxPosition === "left",
              "pl-3 pr-11": checkboxPosition === "right",
            })}
          >
            {checkedElement}
          </div>
        )}
      </div>
    )
  },
)

export type InputCheckboxGroupItemProps = ComponentProps<
  typeof InputCheckboxGroupItem
>
