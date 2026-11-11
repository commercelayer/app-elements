import cn from "classnames"
import debounce from "lodash-es/debounce"
import isEmpty from "lodash-es/isEmpty"
import type React from "react"
import {
  forwardRef,
  type KeyboardEventHandler,
  useCallback,
  useEffect,
  useState,
} from "react"
import type {
  GroupBase,
  InputActionMeta,
  InputProps,
  MenuPosition,
  MultiValue,
  OptionsOrGroups,
  SelectInstance,
  SingleValue,
  StylesConfig,
} from "react-select"
import type AsyncSelect from "react-select/async"
import type AsyncCreatableSelect from "react-select/async-creatable"
import type {
  GroupedSelectValues,
  InputSelectBaseProps,
  InputSelectValue,
  LoadAsyncValues,
} from "./InputSelect"
import components from "./overrides"
import { isSingleValueSelected } from "./utils"

interface AsyncAdditionalProps<Option, Group extends GroupBase<Option>> {
  /**
   * The default set of options to show before the user starts searching. When
   * set to `true`, the results for loadOptions('') will be autoloaded.
   */
  defaultOptions?: OptionsOrGroups<Option, Group> | boolean
  /**
   * If cacheOptions is truthy, then the loaded data will be cached. The cache
   * will remain until `cacheOptions` changes value.
   */
  cacheOptions?: any
  /**
   * Function that returns a promise, which is the set of options to be used
   * once the promise resolves.
   */
  loadOptions?: (
    inputValue: string,
    callback: (options: OptionsOrGroups<Option, Group>) => void,
    // biome-ignore lint/suspicious/noConfusingVoidType: this comes from react-select types, I can't change it
  ) => Promise<OptionsOrGroups<Option, Group>> | void
  /**
   * Will cause the select to be displayed in the loading state, even if the
   * Async select is not currently waiting for loadOptions to resolve
   */
  isLoading?: boolean
}

export interface GenericAsyncSelectComponentProps
  extends Omit<InputSelectBaseProps, "label" | "hint"> {
  loadAsyncValues: LoadAsyncValues
  styles: StylesConfig<InputSelectValue>
  menuPosition?: MenuPosition
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>
  "aria-invalid"?: boolean
  "aria-errormessage"?: string
}

// extracting loadOptions signature from react-select async types
type ReactSelectLoadOptions = Exclude<
  AsyncAdditionalProps<
    InputSelectValue,
    GroupBase<InputSelectValue>
  >["loadOptions"],
  undefined
>

export const GenericAsyncSelectComponent = forwardRef<
  SelectInstance<InputSelectValue, boolean, GroupBase<InputSelectValue>>,
  GenericAsyncSelectComponentProps & {
    SelectComponent: AsyncSelect | AsyncCreatableSelect
  }
>(
  (
    {
      onSelect,
      noOptionsMessage,
      initialValues,
      isOptionDisabled,
      loadAsyncValues,
      SelectComponent,
      asTextSearch = false,
      hideDropdownIndicator = false,
      debounceMs = 500,
      ...rest
    },
    ref,
  ) => {
    const loadOptions = useCallback(
      debounce<ReactSelectLoadOptions>((inputText, callback) => {
        void loadAsyncValues(inputText).then((options) => {
          callback(options)
        })
      }, debounceMs),
      [debounceMs],
    )

    const textSearchProps = useTextSearch({
      onSelect,
      defaultValue: rest.defaultValue,
      value: rest.value,
      initialValues,
      loadAsyncValues,
    })

    useEffect(() => {
      return () => {
        loadOptions.cancel()
      }
    }, [debounceMs])

    return (
      <SelectComponent
        {...rest}
        ref={ref}
        closeMenuOnSelect={rest.isMulti !== true}
        createOptionPosition="first"
        allowCreateWhileLoading
        noOptionsMessage={({ inputValue }) =>
          isEmpty(inputValue) &&
          (initialValues === undefined || initialValues.length === 0)
            ? null
            : noOptionsMessage
        }
        loadOptions={loadOptions}
        isOptionDisabled={isOptionDisabled}
        formatCreateLabel={(v) => v} // to override default `Create "${value}"`
        {...(asTextSearch === true
          ? textSearchProps
          : {
              defaultOptions: initialValues,
              onChange: onSelect,
              // the shared overrides carry the chevron: an async select is still a
              // select, and dropping it left the resource-backed filters (tags,
              // markets) looking like plain text inputs next to the static ones.
              // The `asTextSearch` variant above keeps none — that one is a search
              // field, not a dropdown — and a caller can opt out per field.
              components: hideDropdownIndicator
                ? { ...components, DropdownIndicator: null }
                : components,
            })}
      />
    )
  },
)

function useTextSearch(
  props: Pick<
    GenericAsyncSelectComponentProps,
    "defaultValue" | "value" | "onSelect" | "loadAsyncValues" | "initialValues"
  >,
) {
  const [value, setValue] = useState<
    InputSelectValue | InputSelectValue[] | undefined
  >(
    props.defaultValue != null && isSingleValueSelected(props.defaultValue)
      ? props.defaultValue
      : (props.value ?? undefined),
  )

  const [inputValue, setInputValue] = useState(
    value != null && isSingleValueSelected(value) ? value.label : "",
  )

  const onChange = (
    newValue: SingleValue<InputSelectValue> | MultiValue<InputSelectValue>,
  ) => {
    if (isSingleValueSelected(newValue)) {
      setValue(newValue)
      setInputValue(newValue ? newValue.label : "")
    }

    props.onSelect(newValue)
  }

  const onInputChange = (inputValue: string, { action }: InputActionMeta) => {
    // onBlur => setInputValue to last selected value
    if (action === "input-blur") {
      if (value != null && isSingleValueSelected(value)) {
        setInputValue(value ? value.label : "")
        setValue(value)
      }
    }

    if (action === "input-change") {
      // onInputChange => update inputValue
      setInputValue(inputValue)

      void props.loadAsyncValues(inputValue).then((results) => {
        setDefaultOptions(results)
      })
    }
  }

  const [defaultOptions, setDefaultOptions] = useState<
    GroupedSelectValues | InputSelectValue[] | undefined
  >(props.initialValues)

  return {
    onMenuOpen: () => {
      void props.loadAsyncValues(inputValue).then((results) => {
        setDefaultOptions(results)
      })
    },
    defaultOptions,
    value,
    inputValue,
    onChange,
    onInputChange,
    controlShouldRenderValue: false,
    components: {
      ...components,
      DropdownIndicator: null,
      Input,
    },
  }
}

function Input(props: InputProps<InputSelectValue>): React.JSX.Element {
  const newProps = {
    ...props,
    // `.no-focus` prevents applying default styles from global.css
    inputClassName: cn(props.inputClassName, "no-focus flex-auto"),
    className: "!inline-flex after:hidden",
    isHidden: false,
  }

  return <components.Input {...newProps} />
}

GenericAsyncSelectComponent.displayName = "GenericAsyncSelectComponent"
