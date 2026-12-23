import cn from "classnames"
import { Fragment, useId } from "react"
import { Hint, type HintProps } from "#ui/atoms/Hint"
import { withSkeletonTemplate } from "#ui/atoms/SkeletonTemplate"
import { InputFeedback, type InputFeedbackProps } from "#ui/forms/InputFeedback"
import { Label } from "#ui/forms/Label"
import { Legend } from "#ui/forms/Legend"

export interface InputWrapperBaseProps {
  /**
   * Optional input label
   */
  label?: string
  /**
   * Optional hint to be rendered below
   */
  hint?: {
    icon?: HintProps["icon"]
    text: HintProps["children"]
  }
  /**
   * Optional hint to be rendered below
   */
  feedback?: Omit<InputFeedbackProps, "className">
  /**
   * Show label and input on the same line
   * @default false
   */
  inline?: boolean
}

export interface InputWrapperProps extends InputWrapperBaseProps {
  /**
   * Optional CSS class names used for the input element
   */
  className?: string
  /**
   * The id of the field: the label points to it, and the feedback and the hint
   * take theirs from it. Use `useInputWrapperField` to get it together with the
   * attributes the input needs.
   */
  fieldId?: string
  children: React.ReactNode
  fieldset?: boolean
}

export const InputWrapper = withSkeletonTemplate<InputWrapperProps>(
  ({
    label,
    children,
    className,
    hint,
    feedback,
    fieldId,
    fieldset = false,
    inline = false,
    isLoading,
    delayMs,
    ...rest
  }) => {
    // a group has no field id of its own: the ids only link the fieldset to its
    // feedback and hint
    const generatedId = useId()
    const { feedbackId, hintId, describedBy } = getFieldDescriptionIds(
      fieldId ?? generatedId,
      { feedback, hint },
    )

    const Fieldset = fieldset ? "fieldset" : Fragment
    return (
      <Fieldset {...getFieldsetProps(fieldset, describedBy)}>
        <div
          className={cn(
            {
              "grid grid-cols-[1fr_2fr] gap-2 justify-between items-baseline":
                inline,
            },
            className,
          )}
          {...rest}
        >
          {label != null &&
            (fieldset ? (
              <Legend gap={!inline}>{label}</Legend>
            ) : (
              <Label gap={!inline} htmlFor={fieldId}>
                {label}
              </Label>
            ))}
          <div
            className={cn({
              "w-full flex justify-end text-right": inline,
            })}
          >
            {children}
          </div>
          <div className="col-span-2">
            {feedback != null && (
              <InputFeedback
                id={feedbackId}
                data-testid="input-feedback"
                className={cn({
                  "mt-2": true,
                })}
                {...feedback}
              />
            )}
            {hint != null && (
              <Hint
                id={hintId}
                className={cn({
                  "mt-2": !inline || feedback != null,
                })}
                icon={hint.icon}
              >
                {hint.text}
              </Hint>
            )}
          </div>
        </div>
      </Fieldset>
    )
  },
)

InputWrapper.displayName = "InputWrapper"

/**
 * The ids `InputWrapper` gives to the feedback and the hint of a field, and the
 * `aria-describedby` that links the field to them.
 */
function getFieldDescriptionIds(
  fieldId: string,
  { feedback, hint }: Pick<InputWrapperBaseProps, "feedback" | "hint">,
): { feedbackId?: string; hintId?: string; describedBy?: string } {
  const feedbackId = getFieldPartId(fieldId, "feedback", feedback)
  const hintId = getFieldPartId(fieldId, "hint", hint)
  const describedBy = joinIds(feedbackId, hintId)
  return { feedbackId, hintId, describedBy }
}

/**
 * The id of a part of the field (its feedback or its hint), only when the part
 * is rendered.
 */
function getFieldPartId(
  fieldId: string,
  part: "feedback" | "hint",
  value: unknown,
): string | undefined {
  if (value == null) {
    return undefined
  }
  return `${fieldId}-${part}`
}

/**
 * The ids as an id reference list, left out when there are none.
 */
export function joinIds(...ids: Array<string | undefined>): string | undefined {
  const list = ids.filter((id) => id != null && id !== "")
  if (list.length === 0) {
    return undefined
  }
  return list.join(" ")
}

/**
 * A fieldset is described by the feedback and the hint of the group; the
 * `Fragment` used without a fieldset takes no attributes.
 */
function getFieldsetProps(
  fieldset: boolean,
  describedBy: string | undefined,
): { "aria-describedby"?: string } {
  if (!fieldset) {
    return {}
  }
  return { "aria-describedby": describedBy }
}

/**
 * The id of the field: the one passed, otherwise the generated one, prefixed
 * by the name when there is one.
 */
function getFieldId({
  id,
  name,
  generatedId,
}: {
  id?: string
  name?: string
  generatedId: string
}): string {
  if (id != null) {
    return id
  }
  if (name == null || name === "") {
    return generatedId
  }
  return `${name}-${generatedId}`
}

/**
 * Whether the feedback reports an error. `InputFeedback` falls back to
 * `danger` when no variant is set.
 */
function isErrorFeedback(feedback: InputWrapperBaseProps["feedback"]): boolean {
  if (feedback == null) {
    return false
  }
  return (feedback.variant ?? "danger") === "danger"
}

/**
 * The feedback is the error message of the field only while it reports an error.
 */
function getErrorMessageId(
  isInvalid: boolean,
  feedbackId: string | undefined,
): string | undefined {
  if (!isInvalid) {
    return undefined
  }
  return feedbackId
}

/**
 * A boolean ARIA state that is set only when true, so that the attribute is
 * left out instead of rendered as `"false"`.
 */
function getAriaFlag(value: boolean): true | undefined {
  if (!value) {
    return undefined
  }
  return true
}

interface UseInputWrapperFieldOptions
  extends Pick<InputWrapperBaseProps, "feedback" | "hint"> {
  /**
   * The id passed to the input: when set, it is used as it is.
   */
  id?: string
  /**
   * The name of the input, kept in the generated id to make it readable.
   */
  name?: string
  required?: boolean
  /**
   * An `aria-describedby` passed to the input, kept before the feedback and the hint.
   */
  "aria-describedby"?: string
}

/**
 * Wires an input to the `InputWrapper` around it, so that assistive technology
 * gets what the wrapper only shows: the label, the feedback and the hint, the
 * invalid state and the required state.
 *
 * The id is generated unless one is passed, so that two fields with the same
 * `name` on one page never share it.
 *
 * Spread `wrapperProps` on the `InputWrapper` and `inputProps` on the input.
 * `errorMessageId`, the id of the feedback when it reports an error, is for an
 * input that cannot take `aria-describedby`.
 */
export function useInputWrapperField({
  id,
  name,
  feedback,
  hint,
  required,
  "aria-describedby": ariaDescribedBy,
}: UseInputWrapperFieldOptions): {
  wrapperProps: Pick<InputWrapperProps, "fieldId">
  errorMessageId?: string
  inputProps: {
    id: string
    "aria-describedby"?: string
    "aria-invalid"?: true
    "aria-required"?: true
  }
} {
  const generatedId = useId()
  const fieldId = getFieldId({ id, name, generatedId })
  const { feedbackId, describedBy } = getFieldDescriptionIds(fieldId, {
    feedback,
    hint,
  })
  const isInvalid = isErrorFeedback(feedback)

  return {
    wrapperProps: { fieldId },
    errorMessageId: getErrorMessageId(isInvalid, feedbackId),
    inputProps: {
      id: fieldId,
      "aria-describedby": joinIds(ariaDescribedBy, describedBy),
      "aria-invalid": getAriaFlag(isInvalid),
      "aria-required": getAriaFlag(required === true),
    },
  }
}

export function getFeedbackStyle(
  feedback?: Omit<InputFeedbackProps, "className">,
): Record<string, boolean> {
  return {
    // with feedback
    "focus:ring-0!": feedback != null,
    "shadow-inputfocus! shadow-red-700!": feedback?.variant === "danger",
    "shadow-inputfocus! shadow-green-700!": feedback?.variant === "success",
    "shadow-inputfocus! shadow-orange-800!": feedback?.variant === "warning",
  }
}

export function getFeedbackCssInJs(
  variant?: InputFeedbackProps["variant"],
): Pick<CSSStyleDeclaration, "boxShadow"> & {
  "&:focus-within": {
    boxShadow: string
  }
} {
  switch (variant) {
    case "danger":
      return {
        boxShadow: "inset 0 0 0 2px #BC0007",
        "&:focus-within": {
          boxShadow: "inset 0 0 0 2px #BC0007",
        },
      }

    case "success":
      return {
        boxShadow: "inset 0 0 0 2px #11784C",
        "&:focus-within": {
          boxShadow: "inset 0 0 0 2px #11784C",
        },
      }

    case "warning":
      return {
        boxShadow: "inset 0 0 0 2px #AA4400",
        "&:focus-within": {
          boxShadow: "inset 0 0 0 2px #AA4400",
        },
      }

    default:
      return {
        // the same border as the other fields (`styles/global.css`)
        boxShadow: "inset 0 0 0 1px var(--color-gray-400)",
        "&:focus-within": {
          boxShadow: "inset 0 0 0 2px #101111",
        },
      }
  }
}
