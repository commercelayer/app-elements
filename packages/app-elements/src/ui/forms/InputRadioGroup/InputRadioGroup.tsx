import cn from "classnames"
import {
  type ComponentProps,
  Fragment,
  type JSX,
  type ReactNode,
  useEffect,
  useState,
} from "react"
import { Card } from "#ui/atoms/Card"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import {
  InputWrapper,
  type InputWrapperBaseProps,
} from "#ui/internals/InputWrapper"

interface OptionItem {
  /**
   * Item identifier, must be unique and will be used for the onChange callback
   */
  value: string
  /**
   * Item content to be displayed in the central section of the row
   */
  content: ReactNode
  /**
   * Additional `Element` to be rendered when the input is checked
   */
  checkedElement?: JSX.Element
  /**
   * Optional CSS class name to be applied to the card item
   */
  className?: string
}

interface Props extends Pick<InputWrapperBaseProps, "feedback" | "hint"> {
  /**
   * Text to be displayed on top of the list
   */
  title?: string
  /**
   * Names the group for assistive technologies when it shows no `title`.
   */
  "aria-label"?: string
  /**
   * Input name, will be used to set the html name for all radios
   */
  name: string
  /**
   * List of options to render as radio
   */
  options: OptionItem[]
  /**
   * Default value
   */
  defaultValue?: string
  /**
   * Callback triggered when the user update the selection
   */
  onChange?: (selected: string | undefined) => void
  /**
   * Show input element
   */
  showInput?: boolean
  /**
   * Define how the item options are rendered
   * @default list
   */
  viewMode?: "list" | "inline" | "grid" | "simple"
}

export const InputRadioGroup = withSkeletonTemplate<Props>(
  ({
    name,
    options,
    defaultValue,
    title,
    onChange = () => {},
    showInput = true,
    viewMode = "list",
    feedback,
    hint,
    "aria-label": ariaLabel,
  }) => {
    const [selectedValue, setSelectedValue] = useState(defaultValue)

    useEffect(
      function handleOnChange() {
        onChange(selectedValue)
      },
      [selectedValue],
    )

    return (
      <InputWrapper fieldset label={title} feedback={feedback} hint={hint}>
        <div
          role="radiogroup"
          aria-label={ariaLabel}
          className={cn("flex gap-2 wrap", {
            "flex-col": ["list", "simple"].includes(viewMode),
            "gap-4": ["inline", "grid"].includes(viewMode),
            "flex-row *:shrink *:grow *:basis-0": viewMode === "inline",
            "grid grid-cols-2": viewMode === "grid",
          })}
        >
          {options.map((optionItem) => {
            const isSelected = optionItem.value === selectedValue

            const option = (
              <div>
                <label
                  className={cn(
                    "flex gap-4 cursor-pointer h-full text-sm leading-5",
                    {
                      "rounded-md px-4 py-4": viewMode !== "simple",
                      "rounded-sm": viewMode === "simple",
                      "items-center": ["list", "simple"].includes(viewMode),
                      // the radio is only visually hidden, so the option shows where the focus is
                      "has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary":
                        !showInput,
                      // inside the card, whose overflow would clip an outer ring
                      "has-[input:focus-visible]:ring-inset":
                        !showInput && viewMode !== "simple",
                    },
                  )}
                  data-testid="InputRadioGroup-item"
                >
                  <input
                    type="radio"
                    checked={isSelected}
                    name={name}
                    value={optionItem.value}
                    onChange={(event) => {
                      setSelectedValue(event.currentTarget.value)
                    }}
                    className={cn(
                      "border border-gray-300 rounded-full w-[18px] h-[18px] text-primary",
                      // an outline around the circle: the global inset ring of inputs
                      // vanishes on a checked radio, filled with the same color
                      "no-focus focus:ring-0 focus:ring-offset-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary focus-visible:outline-offset-2",
                      // visually hidden but still a radio: it keeps the name, the focus and the arrow keys
                      { "sr-only": !showInput },
                    )}
                  />

                  <div className="flex-1">{optionItem.content}</div>
                </label>
                {optionItem.checkedElement != null && isSelected && (
                  <div className="my-2 ml-[18px] pl-4">
                    {optionItem.checkedElement}
                  </div>
                )}
              </div>
            )

            if (viewMode === "simple") {
              return <Fragment key={optionItem.value}>{option}</Fragment>
            }

            return (
              <Card
                key={optionItem.value}
                overflow="hidden"
                className={cn(optionItem.className, {
                  "p-1! hover:border-black hover:border-2 hover:p-[calc(theme(space.1)-1px)]!":
                    !isSelected,
                  "border-primary-500 border-2 p-[calc(theme(space.1)-1px)]!":
                    isSelected,
                })}
              >
                {option}
              </Card>
            )
          })}
        </div>
      </InputWrapper>
    )
  },
)

InputRadioGroup.displayName = "InputRadioGroup"

export type InputRadioGroupProps = ComponentProps<typeof InputRadioGroup>
