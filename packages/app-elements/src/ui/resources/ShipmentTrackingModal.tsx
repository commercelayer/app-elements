import type { Parcel, Shipment } from "@commercelayer/sdk"
import { type FC, type ReactNode, useEffect, useMemo, useState } from "react"
import { formatDate, sortAndGroupByDate } from "#helpers/date"
import {
  getParcelTrackingDetail,
  getParcelTrackingDetails,
  getShipmentRate,
} from "#helpers/tracking"
import { useTranslation } from "#providers/i18n"
import { useTokenProvider } from "#providers/TokenProvider"
import { Button } from "#ui/atoms/Button"
import { CopyToClipboard } from "#ui/atoms/CopyToClipboard"
import { Icon } from "#ui/atoms/Icon"
import { Steps } from "#ui/atoms/Steps"
import { Text } from "#ui/atoms/Text"
import { Dropdown, DropdownItem } from "#ui/composite/Dropdown"
import { Modal } from "#ui/composite/Modal"

export interface ShipmentTrackingModalProps {
  /**
   * The shipment to track, with its `parcels` (and their `package`) included.
   */
  shipment: Shipment
  /** Whether the modal is open. */
  show: boolean
  /** Called when the modal asks to close. */
  onClose: () => void
  /**
   * The parcel shown when the modal opens. Defaults to the first parcel with a
   * tracking number.
   */
  parcelId?: string
}

const trackingSteps = [
  "pre_transit",
  "in_transit",
  "out_for_delivery",
  "delivered",
] as const

/**
 * The parcels that can be tracked: the ones with a tracking number. With a
 * single tracking number for the whole shipment, that is one parcel.
 */
export function getTrackableParcels(shipment: Shipment): Parcel[] {
  return (
    shipment.parcels?.filter(
      (parcel) =>
        parcel.tracking_number != null && parcel.tracking_number !== "",
    ) ?? []
  )
}

/**
 * Index of the tracking step the parcel is at, or `-1` when it is at none of
 * them (no status yet, or a status out of the regular flow, such as a return).
 */
function getTrackingStep(parcel: Parcel): number {
  const status =
    parcel.tracking_status ?? getParcelTrackingDetail(parcel)?.status
  if (status === "available_for_pickup") {
    return trackingSteps.indexOf("out_for_delivery")
  }
  return trackingSteps.indexOf(status as (typeof trackingSteps)[number])
}

/**
 * Tracking of a shipment: the progress of a parcel, its details and the
 * activity reported by the carrier. When the shipment has more than one
 * tracking number, a menu in the header switches between its parcels.
 */
export const ShipmentTrackingModal: FC<ShipmentTrackingModalProps> = ({
  shipment,
  show,
  onClose,
  parcelId,
}) => {
  const { t } = useTranslation()
  const parcels = useMemo(() => getTrackableParcels(shipment), [shipment])
  const [selectedId, setSelectedId] = useState(parcelId)

  // every opening starts from the parcel it was asked for
  useEffect(() => {
    if (show) {
      setSelectedId(parcelId)
    }
  }, [show, parcelId])

  const parcel =
    parcels.find((parcel) => parcel.id === selectedId) ?? parcels[0]

  const stepLabels = [
    t("common.tracking_details.tracking_pre_transit"),
    t("common.tracking_details.tracking_in_transit"),
    t("common.tracking_details.tracking_out_for_delivery"),
    t("common.tracking_details.tracking_delivered"),
  ]

  const parcelName = (parcel: Parcel): string =>
    `${parcel.package?.name ?? t("resources.parcels.name")} #${
      (shipment.parcels?.indexOf(parcel) ?? 0) + 1
    }`

  return (
    <Modal show={show} onClose={onClose} size="large" dismissible>
      <Modal.Header>
        <span className="flex items-center gap-3">
          {t("common.tracking")}
          {parcel != null && parcels.length > 1 && (
            <Dropdown
              menuPosition="bottom-left"
              menuWidth="wide"
              dropdownLabel={
                <Button
                  type="button"
                  variant="secondary"
                  size="mini"
                  alignItems="center"
                  aria-label={`${t("resources.parcels.name")}: ${parcelName(parcel)}`}
                >
                  {parcelName(parcel)}
                  <Icon name="caretDown" size={12} aria-hidden="true" />
                </Button>
              }
              dropdownItems={parcels.map((item) => (
                <DropdownItem
                  key={item.id}
                  role="menuitemradio"
                  checked={item.id === parcel.id}
                  label={parcelName(item)}
                  info={stepLabels[getTrackingStep(item)]}
                  onClick={() => {
                    setSelectedId(item.id)
                  }}
                />
              ))}
            />
          )}
        </span>
      </Modal.Header>
      <Modal.Body>
        {parcel != null && (
          <TrackingContent
            shipment={shipment}
            parcel={parcel}
            stepLabels={stepLabels}
          />
        )}
      </Modal.Body>
    </Modal>
  )
}

ShipmentTrackingModal.displayName = "ShipmentTrackingModal"

const TrackingContent: FC<{
  shipment: Shipment
  parcel: Parcel
  stepLabels: string[]
}> = ({ shipment, parcel, stepLabels }) => {
  const { t } = useTranslation()
  const { user } = useTokenProvider()
  const rate = getShipmentRate(shipment)
  const step = getTrackingStep(parcel)

  const date = (isoDate?: string | null): string | null =>
    isoDate == null
      ? null
      : formatDate({
          isoDate,
          format: "date",
          timezone: user?.timezone,
          locale: user?.locale,
        })

  const isDelivered =
    shipment.status === "delivered" && shipment.delivered_at != null

  const groupedEvents = useMemo(
    () =>
      sortAndGroupByDate(
        getParcelTrackingDetails(parcel).flatMap((detail) =>
          detail.datetime == null ? [] : [{ date: detail.datetime, detail }],
        ),
        { timezone: user?.timezone, locale: user?.locale },
      ),
    [parcel, user?.timezone, user?.locale],
  )

  return (
    <div className="flex flex-col gap-8">
      {/* the step labels hang below the bar: the padding makes room for them */}
      <div className="pt-2 pb-4">
        <Steps
          steps={stepLabels.map((label, index) => ({
            label,
            active: index === step,
          }))}
        />
      </div>

      <dl className="border border-gray-200 rounded text-sm">
        <DetailRow label={t("common.tracking_details.tracking_number")}>
          {parcel.tracking_number != null && (
            // reversed, so the copy button sits before the number but is read
            // after it
            <span className="flex flex-row-reverse items-center justify-start gap-1">
              <span className="wrap-anywhere">{parcel.tracking_number}</span>
              <CopyToClipboard
                value={parcel.tracking_number}
                showValue={false}
                className="shrink-0"
              />
            </span>
          )}
        </DetailRow>
        <DetailRow label={t("common.tracking_details.carrier")}>
          {rate == null ? null : `${rate.carrier} · ${rate.service}`}
        </DetailRow>
        {isDelivered ? (
          <DetailRow label={t("common.tracking_details.delivered_on")}>
            {date(shipment.delivered_at)}
          </DetailRow>
        ) : (
          <DetailRow label={t("common.estimated_delivery")}>
            {date(rate?.delivery_date)}
          </DetailRow>
        )}
      </dl>

      <section>
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h3 className="font-semibold">
            {t("common.tracking_details.activity")}
          </h3>
          {parcel.tracking_status_updated_at != null && (
            <Text size="small" variant="info">
              {t("common.updated")}{" "}
              {formatDate({
                isoDate: parcel.tracking_status_updated_at,
                format: "full",
                timezone: user?.timezone,
                locale: user?.locale,
              })}
            </Text>
          )}
        </div>
        {Object.keys(groupedEvents).length === 0 ? (
          <Text variant="info">{t("common.tracking_details.no_activity")}</Text>
        ) : (
          <div className="rounded bg-gray-50 px-6 py-5 flex flex-col gap-5">
            {Object.entries(groupedEvents).map(([day, events]) => (
              <div key={day} data-testid="tracking-activity-day">
                <Text tag="div" size="x-small" variant="info" weight="bold">
                  {day}
                </Text>
                <ol className="mt-2 flex flex-col gap-3">
                  {events.map(({ date, detail }) => (
                    <li
                      key={`${date}-${detail.message}`}
                      className="flex gap-4 text-sm"
                    >
                      <span className="text-gray-500 tabular-nums shrink-0">
                        {formatDate({
                          isoDate: date,
                          format: "time",
                          timezone: user?.timezone,
                          locale: user?.locale,
                        })}
                      </span>
                      <span className="flex-1 min-w-0 font-semibold">
                        {detail.message ?? detail.status}
                      </span>
                      {detail.tracking_location != null && (
                        <span className="text-gray-500 text-right">
                          {[
                            detail.tracking_location.city,
                            detail.tracking_location.country,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const DetailRow: FC<{ label: string; children?: ReactNode }> = ({
  label,
  children,
}) => {
  const { t } = useTranslation()
  const isEmpty = children == null || children === "" || children === false
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-2 min-h-10 not-first:border-t not-first:border-gray-100">
      <dt className="text-gray-500 shrink-0">{label}</dt>
      <dd
        className={
          isEmpty
            ? "text-gray-300"
            : "font-semibold text-right min-w-0 tabular-nums"
        }
      >
        {isEmpty ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">{t("common.not_available")}</span>
          </>
        ) : (
          children
        )}
      </dd>
    </div>
  )
}
