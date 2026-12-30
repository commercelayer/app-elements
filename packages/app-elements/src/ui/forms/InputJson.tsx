import isEmpty from "lodash-es/isEmpty"
import { type JSX, useEffect, useState } from "react"
import {
  InputWrapper,
  type InputWrapperBaseProps,
  useInputWrapperField,
} from "#ui/internals/InputWrapper"

export interface InputJsonProps<JsonType> extends InputWrapperBaseProps {
  placeholder: object
  validateFn: (json: any) => JsonType
  onDataReady: (validJson: JsonType) => void
  onDataResetRequest: () => void
  errorMessageText?: string
  className?: string
}

export function InputJson<JsonType extends object>({
  placeholder,
  validateFn,
  onDataReady,
  onDataResetRequest,
  errorMessageText = "Invalid JSON",
  className,
  label,
  feedback,
  hint,
  ...rest
}: InputJsonProps<JsonType>): JSX.Element {
  const [value, setValue] = useState("")
  const [internalFeedback, setInternalFeedback] =
    useState<InputWrapperBaseProps["feedback"]>(feedback)
  const { wrapperProps, inputProps } = useInputWrapperField({
    feedback: internalFeedback,
    hint,
  })

  useEffect(
    function parseValueAsJson() {
      setInternalFeedback(undefined)
      if (isEmpty(value)) {
        onDataResetRequest()
        return
      }
      try {
        const json = JSON.parse(value)
        const validData = validateFn(json)
        onDataReady(validData)
      } catch {
        onDataResetRequest()
        setInternalFeedback({
          variant: "danger",
          message: errorMessageText,
        })
      }
    },
    [value],
  )

  return (
    <InputWrapper
      className={className}
      label={label}
      hint={hint}
      feedback={internalFeedback}
      {...wrapperProps}
      {...rest}
    >
      {/* The global focus ring of a textarea is drawn inside it in the primary
      color, which does not show on this black field: the ring is drawn around
      the field instead, by its wrapper. */}
      <div className="rounded-md has-[textarea:focus-visible]:outline-solid has-[textarea:focus-visible]:outline-2 outline-offset-2 outline-primary">
        <textarea
          {...inputProps}
          data-gramm="false"
          placeholder={preparePlaceholder(placeholder)}
          value={value}
          onChange={(e) => {
            setValue(e.currentTarget.value)
          }}
          onBlur={() => {
            setValue(prettifyJson)
          }}
          className="block bg-black text-white font-medium text-xs font-mono h-72 p-3 w-full rounded-md outline-hidden"
        />
      </div>
    </InputWrapper>
  )
}

InputJson.displayName = "InputJson"

function preparePlaceholder(obj: object): string {
  const content = JSON.stringify(obj, null, 2)
  return `Example: \n${content}`
}

function prettifyJson(maybeJsonString: string): string {
  try {
    return JSON.stringify(JSON.parse(maybeJsonString), null, 2)
  } catch {
    return maybeJsonString
  }
}
