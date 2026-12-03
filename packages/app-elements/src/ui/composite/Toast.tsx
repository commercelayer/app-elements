import classNames from "classnames"
import type React from "react"
import { createPortal } from "react-dom"
import {
  type Id,
  ToastContainer as OriginalToastContainer,
  toast as originalToast,
  type ToastContentProps,
  type ToastOptions,
} from "react-toastify"
import { t } from "#providers/i18n"
import { Icon } from "#ui/atoms/Icon"
import { getTopLayerHost } from "#ui/internals/topLayerHost"

export const ToastContainer = (): React.JSX.Element => {
  return createPortal(
    <OriginalToastContainer
      newestOnTop
      position="bottom-right"
      hideProgressBar
      autoClose={5000}
      closeOnClick={false}
      pauseOnHover
      closeButton={false}
    />,
    getTopLayerHost(),
  )
}

interface ToastData {
  content: string
}

const Msg = ({
  closeToast,
  data,
}: ToastContentProps<ToastData>): React.JSX.Element => {
  return (
    <div className="border border-white/10 min-h-max p-0 text-white flex w-full">
      <div className="grow py-3 px-4 text-sm leading-5 font-semibold">
        {data.content}
      </div>
      <button
        type="button"
        aria-label={t("common.close")}
        className={classNames("border-l border-white/10 p-3 self-stretch")}
        onClick={() => {
          closeToast()
        }}
      >
        <Icon size={16} name="x" className="grow cursor-pointer" />
      </button>
    </div>
  )
}

export function toast<TData = unknown>(
  content: string,
  { type }: Options<TData> = { type: "default" },
): Id {
  return originalToast<ToastData>(Msg, {
    className: classNames("border-0! p-0! min-h-max!", {
      "bg-black!": type === "default",
      "bg-green-700!": type === "success",
      "bg-red-700!": type === "error",
    }),
    data: { content },
    icon: false,
    type,
  })
}

interface Options<Data = unknown> {
  type: Exclude<NonNullable<ToastOptions<Data>["type"]>, "info" | "warning">
}
