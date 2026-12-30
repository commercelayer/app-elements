import { TZDateMini as TZDate } from "@date-fns/tz"
import { CalendarBlankIcon, XIcon } from "@phosphor-icons/react"
import cn from "classnames"
import {
  type ComponentProps,
  createContext,
  type FC,
  forwardRef,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"
import DatePicker, { CalendarContainer } from "react-datepicker"
import { createPortal } from "react-dom"
import { isDateValid } from "#helpers/date"
import { t } from "#providers/i18n"
import { useDialogPortalTarget } from "#ui/internals/dialogPortal"
import {
  getFeedbackStyle,
  InputWrapper,
  type InputWrapperBaseProps,
  useInputWrapperField,
} from "#ui/internals/InputWrapper"

export type MaybeDate = Date | null

export interface InputDateProps extends InputWrapperBaseProps {
  /**
   * HTML id of the date input. When not set, one is generated.
   */
  id?: string
  /**
   * Field name, kept in the generated id to make it readable
   */
  name?: string
  /**
   * Controlled value
   */
  value?: MaybeDate
  /**
   * Callback fired when value is changed
   */
  onChange: (date: MaybeDate) => void
  /**
   * Optional CSS class names used for the outer wrapper/container element
   */
  wrapperClassName?: string
  /**
   * Optional CSS class names used for the input element
   */
  inputClassName?: string
  /**
   * Optional placeholder text
   */
  placeholder?: string
  /**
   * Show the time selector
   */
  showTimeSelect?: boolean | undefined
  /**
   * String to be parsed as formatter (eg. MM/dd/yyyy, dd-MM-yy, ect...).
   * When undefined, will autodetect format from user's browser.
   */
  format?: string
  /**
   * Timezone string to be used for date formatting.
   * (eg. `Africa/Nairobi`, `America/New_York`, `Etc/UTC`, ect...).
   * When undefined or not valid, will autodetect user's browser timezone.
   */
  timezone?: string
  /**
   * Disable selection of previous dates
   */
  minDate?: Date
  /**
   * Set placeholder as detected date format
   */
  autoPlaceholder?: boolean
  /**
   * Enables a button to clear the selected date
   */
  isClearable?: boolean
  /**
   * Prevent the date picker calendar from opening on focus,
   * this is useful when showing validation error message and
   * to avoid the calendar to open on top of the error message
   */
  preventOpenOnFocus?: boolean
  /**
   * Use fixed positioning strategy for the date picker popper.
   *
   * Not needed inside a `Modal` or an overlay: there the calendar is portalled
   * into their `<dialog>` and positioned as fixed on its own.
   * @default false
   */
  fixedPopper?: boolean
  /**
   * Names the field for assistive technologies when it shows no `label`.
   */
  "aria-label"?: string
}

export const InputDateComponent = forwardRef<DatePicker, InputDateProps>(
  (
    {
      onChange,
      value,
      wrapperClassName,
      inputClassName,
      showTimeSelect = false,
      format,
      timezone,
      placeholder,
      minDate,
      label,
      autoPlaceholder,
      isClearable,
      hint,
      feedback,
      preventOpenOnFocus,
      fixedPopper = false,
      id,
      name,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ): JSX.Element => {
    const pickerRef = useRef<DatePicker>(null)
    // the forwarded ref still gets the picker; the component needs it too
    useImperativeHandle(ref, () => pickerRef.current as DatePicker)

    const selectedDateInTimezone = useMemo(
      () => (value == null ? null : toPickerDate(value, timezone)),
      [value, timezone],
    )
    const minDateInTimezone = useMemo(
      () => (minDate == null ? undefined : toPickerDate(minDate, timezone)),
      [minDate, timezone],
    )

    // Inside a `Modal` or an overlay the calendar goes into its `<dialog>`: left
    // in place it is clipped by the scrolling body, and in a drawer even a fixed
    // one is, since the panel keeps the `transform` of its slide-in animation.
    const dialog = useDialogPortalTarget()
    const popperContainer = useMemo<FC<{ children?: ReactNode }> | undefined>(
      () =>
        dialog == null
          ? undefined
          : ({ children }) => createPortal(children, dialog),
      [dialog],
    )

    // the input says it opens the calendar and whether it is open, as in the
    // date picker combobox pattern: react-datepicker sets none of this itself
    const [isCalendarOpen, setIsCalendarOpen] = useState(false)
    const calendarId = useId()

    const { wrapperProps, inputProps } = useInputWrapperField({
      id,
      name,
      feedback,
      hint,
    })

    // react-datepicker passes no `aria-label` to its input, only an
    // `aria-labelledby`: the name is held by a hidden element
    const hiddenLabelId = useId()
    const labelledBy = getLabelledBy(ariaLabel, hiddenLabelId)

    const dateFormat = format ?? detectDateTimeFormat(showTimeSelect)
    return (
      <InputWrapper
        {...rest}
        className={wrapperClassName}
        hint={hint}
        feedback={feedback}
        label={label}
        {...wrapperProps}
      >
        <div className="relative w-full">
          {labelledBy != null && (
            <span id={labelledBy} className="sr-only">
              {ariaLabel}
            </span>
          )}
          <CalendarIdContext.Provider value={calendarId}>
            <DatePicker
              ref={pickerRef}
              customInput={
                <input
                  type="text"
                  role="combobox"
                  aria-haspopup="dialog"
                  aria-expanded={isCalendarOpen}
                  aria-controls={getCalendarControls(
                    isCalendarOpen,
                    calendarId,
                  )}
                />
              }
              calendarContainer={CalendarContainerWithId}
              onCalendarOpen={() => {
                setIsCalendarOpen(true)
              }}
              onCalendarClose={() => {
                setIsCalendarOpen(false)
              }}
              onKeyDown={(event) => {
                keepFocusOnEnter(event, pickerRef.current)
              }}
              id={inputProps.id}
              name={name}
              ariaLabelledBy={labelledBy}
              ariaDescribedBy={inputProps["aria-describedby"]}
              ariaInvalid={toAriaString(inputProps["aria-invalid"])}
              popperProps={
                fixedPopper || dialog != null
                  ? {
                      strategy: "fixed",
                    }
                  : undefined
              }
              popperContainer={popperContainer}
              popperClassName={
                dialog != null
                  ? "react-datepicker-popper--in-dialog"
                  : undefined
              }
              selected={selectedDateInTimezone}
              onChange={(date) => {
                onChange(date == null ? null : fromPickerDate(date, timezone))
              }}
              dateFormat={dateFormat}
              showTimeSelect={showTimeSelect}
              placeholderText={
                autoPlaceholder === true
                  ? dateFormat.toLowerCase()
                  : placeholder
              }
              minDate={minDateInTimezone}
              openToDate={selectedDateInTimezone ?? minDateInTimezone}
              className={cn(
                "block w-full px-4 py-2.5 placeholder:text-gray-400 font-normal text-sm",
                "rounded outline-0",
                "transition duration-500 ease-in-out focus:outline-0 focus:border-primary-light",
                getFeedbackStyle(feedback),
                inputClassName,
              )}
              preventOpenOnFocus={preventOpenOnFocus}
              fixedHeight
            />
          </CalendarIdContext.Provider>
          <div className="absolute top-0 bottom-0 right-4 flex items-center pointer-events-none touch-none">
            <CalendarBlankIcon />
          </div>
          {selectedDateInTimezone != null && isClearable === true ? (
            <button
              type="button"
              aria-label={t("common.clear_value")}
              className="absolute top-0 bottom-0 right-11 flex items-center"
              onClick={() => {
                onChange(null)
              }}
            >
              <XIcon />
            </button>
          ) : null}
        </div>
      </InputWrapper>
    )
  },
)

InputDateComponent.displayName = "InputDateComponent"

/**
 * The id of the hidden element that names the input, only when there is a name
 * to hold.
 */
function getLabelledBy(
  ariaLabel: string | undefined,
  hiddenLabelId: string,
): string | undefined {
  if (ariaLabel == null || ariaLabel === "") {
    return undefined
  }
  return hiddenLabelId
}

/**
 * The id of the calendar, for the input's `aria-controls`. It reaches the
 * calendar through context since the container takes no id of its own, and
 * even when the calendar is portalled into a dialog.
 */
const CalendarIdContext = createContext<string | undefined>(undefined)

/**
 * The library's calendar container, inside an element with the id the input
 * points to.
 */
function CalendarContainerWithId(
  props: ComponentProps<typeof CalendarContainer>,
): JSX.Element {
  const calendarId = useContext(CalendarIdContext)
  return (
    <div id={calendarId}>
      <CalendarContainer {...props} />
    </div>
  )
}

/**
 * The calendar exists only while it is open: an `aria-controls` pointing to a
 * missing element is invalid.
 */
function getCalendarControls(
  isCalendarOpen: boolean,
  calendarId: string,
): string | undefined {
  if (!isCalendarOpen) {
    return undefined
  }
  return calendarId
}

/**
 * react-datepicker takes its ARIA states as strings.
 */
function toAriaString(value: true | undefined): "true" | undefined {
  if (value !== true) {
    return undefined
  }
  return "true"
}

/**
 * The calendar reads and builds dates in the browser's timezone. It gets a date
 * showing, in the browser's timezone, the same wall-clock time `date` shows in
 * `timezone`: the day and time it highlights are then the ones the user sees.
 */
function toPickerDate(date: Date, timezone?: string): Date {
  if (timezone == null) return date
  const zonedDate = new TZDate(date, timezone)
  if (!isDateValid(zonedDate)) return date
  return new Date(
    zonedDate.getFullYear(),
    zonedDate.getMonth(),
    zonedDate.getDate(),
    zonedDate.getHours(),
    zonedDate.getMinutes(),
    zonedDate.getSeconds(),
    zonedDate.getMilliseconds(),
  )
}

/**
 * The reverse of `toPickerDate`: the wall-clock time picked in the calendar is
 * read in `timezone`, so the user gets the day and time they clicked whatever
 * the browser's timezone.
 */
function fromPickerDate(date: Date, timezone?: string): Date {
  if (timezone == null) return date
  const zonedDate = new TZDate(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
    timezone,
  )
  return isDateValid(zonedDate) ? new Date(zonedDate.getTime()) : date
}

function detectDateTimeFormat(showTime: boolean): string {
  const date = new Date(2023, 11, 15) //  15th of December

  const dateFormat = date
    .toLocaleDateString()
    .replace("15", "dd")
    .replace("12", "MM")
    .replace("2023", "yyyy")

  const timeFormat = ", h:mm aa"

  return `${dateFormat}${showTime ? timeFormat : ""}`
}

/**
 * On Enter in the input, with the calendar open, `react-datepicker` blurs the
 * input and leaves no element focused. The focus goes back to the input, as the
 * library already does on Escape, without reopening the calendar.
 */
function keepFocusOnEnter(
  event: KeyboardEvent<HTMLElement>,
  picker: DatePicker | null,
): void {
  if (event.key !== "Enter" || picker == null || !picker.isCalendarOpen()) {
    return
  }
  // after the library has handled the key: it blurs the input and closes the
  // calendar right after this handler returns
  setTimeout(() => {
    picker.sendFocusBackToInput()
  })
}
