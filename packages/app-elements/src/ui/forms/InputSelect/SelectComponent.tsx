import { forwardRef, type KeyboardEventHandler } from "react"
import Select, {
  type GroupBase,
  type MenuPosition,
  type SelectInstance,
  type StylesConfig,
} from "react-select"
import type { InputSelectBaseProps, InputSelectValue } from "./InputSelect"
import components from "./overrides"

export interface SelectComponentProps
  extends Omit<InputSelectBaseProps, "label" | "hint"> {
  styles: StylesConfig<InputSelectValue>
  menuPosition?: MenuPosition
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>
  hideDropdownIndicator?: boolean
  "aria-invalid"?: boolean
  "aria-errormessage"?: string
}

export const SelectComponent = forwardRef<
  SelectInstance<InputSelectValue, boolean, GroupBase<InputSelectValue>>,
  SelectComponentProps
>(
  (
    {
      onSelect,
      noOptionsMessage,
      isOptionDisabled,
      initialValues,
      hideDropdownIndicator = false,
      ...rest
    },
    ref,
  ) => {
    return (
      <Select
        {...rest}
        ref={ref}
        isOptionDisabled={isOptionDisabled}
        options={initialValues}
        onChange={onSelect}
        closeMenuOnSelect={rest.isMulti !== true}
        noOptionsMessage={() => noOptionsMessage}
        components={
          hideDropdownIndicator
            ? { ...components, DropdownIndicator: null }
            : components
        }
        /**
         * With this change we ensure that the select control is always on top when focused.
         * Thanks to this it is possible to have tooltips or other elements that open on
         * hover/focus inside the options and they stay on top of the options menu.
         */
        classNames={{
          control: (state) => (state.isFocused ? "z-[101]" : ""),
        }}
      />
    )
  },
)

SelectComponent.displayName = "SelectComponent"
