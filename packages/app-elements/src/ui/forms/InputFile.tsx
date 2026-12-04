import { UploadSimpleIcon } from "@phosphor-icons/react"
import cn from "classnames"
import { forwardRef, type JSX, useId } from "react"
import invariant from "ts-invariant"
import { t } from "#providers/i18n"
import {
  getFeedbackStyle,
  InputWrapper,
  type InputWrapperBaseProps,
  joinIds,
  useInputWrapperField,
} from "#ui/internals/InputWrapper"
import { getInteractiveElementClassName } from "#ui/internals/InteractiveElement.className"

export interface InputFileProps
  extends InputWrapperBaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /**
   * The title is shown within the input.
   */
  title: string
  /**
   * If defined, it shows a progress bar at the bottom. It must be between 0 and 100.
   */
  progress?: number
}

export const InputFile = forwardRef<HTMLInputElement, InputFileProps>(
  (
    { className, progress, label, hint, feedback, inline, title, ...rest },
    ref,
  ): JSX.Element => {
    invariant(
      progress === undefined || (progress >= 0 && progress <= 100),
      "When set, progress must be between 0 and 100 range",
    )
    const titleId = `${useId()}-title`
    const { wrapperProps, inputProps } = useInputWrapperField({
      id: rest.id,
      name: rest.name,
      feedback,
      hint,
      required: rest.required,
      "aria-describedby": joinIds(
        rest["aria-describedby"],
        getTitleDescriptionId(label, titleId),
      ),
    })
    return (
      <InputWrapper
        label={label}
        inline={inline}
        hint={hint}
        feedback={feedback}
        {...wrapperProps}
      >
        <div
          className={cn(
            "h-52 w-full p-4 text-center relative border bg-white rounded-md flex flex-col justify-center items-center hover:bg-gray-50 transition-bg group overflow-hidden",
            // the input is transparent and covers the whole area: the area
            // shows the focus in its place, over the feedback color as the
            // other inputs do
            "has-[input:focus-visible]:shadow-inputfocus! has-[input:focus-visible]:shadow-primary!",
            className,
            getFeedbackStyle(feedback),
          )}
        >
          <input
            type="file"
            {...getTitleLabelProps(label, titleId, rest)}
            {...rest}
            {...inputProps}
            ref={ref}
            className="inset-0 absolute opacity-0 z-10 cursor-pointer"
          />
          <UploadSimpleIcon className="mb-2" size={32} aria-hidden />
          <div id={titleId} className="font-semibold text-sm text-gray-800">
            {title}
          </div>
          <div className="text-sm font-normal">
            {t("common.forms.drag_here_or")}{" "}
            {/* it looks like a link, but the whole area opens the file picker:
                a button here would be a second Tab stop that does nothing */}
            <span
              className={getInteractiveElementClassName({
                children: t("common.forms.browse_files"),
                variant: "link",
              })}
            >
              {t("common.forms.browse_files")}
            </span>
          </div>
          {progress != null ? (
            <div
              className="absolute bg-primary h-1 bottom-0 left-0 transition-all"
              style={{ width: `${progress}%` }}
            />
          ) : null}
        </div>
      </InputWrapper>
    )
  },
)

InputFile.displayName = "InputFile"

type LabellingProps = Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "aria-label" | "aria-labelledby"
>

/**
 * Without a `label`, the title shown in the drop area is the name of the
 * input, unless a name is passed.
 */
function getTitleLabelProps(
  label: string | undefined,
  titleId: string,
  props: LabellingProps,
): Pick<LabellingProps, "aria-labelledby"> {
  if (label != null) {
    return {}
  }
  if (props["aria-label"] != null || props["aria-labelledby"] != null) {
    return {}
  }
  return { "aria-labelledby": titleId }
}

/**
 * With a `label`, the label names the input and the title describes it.
 */
function getTitleDescriptionId(
  label: string | undefined,
  titleId: string,
): string | undefined {
  if (label == null) {
    return undefined
  }
  return titleId
}
