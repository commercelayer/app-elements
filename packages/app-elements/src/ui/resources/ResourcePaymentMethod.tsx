import type {
  CustomerPaymentSource,
  Order,
  PaymentMethod,
} from "@commercelayer/sdk"
import cn from "classnames"
import isEmpty from "lodash-es/isEmpty"
import lowerFirst from "lodash-es/lowerFirst"
import type { FC, ReactNode } from "react"
import type { SetNonNullable, SetRequired } from "type-fest"
import { z } from "zod"
import { formatDate } from "#helpers/date"
import { useTranslation } from "#providers/i18n"
import { useTokenProvider } from "#providers/TokenProvider"
import { Text } from "#ui/atoms/Text"
import { Accordion } from "#ui/composite/Accordion"

type PaymentMethodResource =
  | SetRequired<
      SetNonNullable<Partial<Order>, "payment_method">,
      "payment_method"
    >
  | SetRequired<
      SetNonNullable<CustomerPaymentSource, "payment_source">,
      "payment_source"
    >

export interface ResourcePaymentMethodProps {
  /**
   * Any resource that has `payment_source` or `payment_method` properties is actually eligible.
   * But we are only interested in `Order` and `CustomerPaymentSource` resources.
   */
  resource: PaymentMethodResource
  /**
   * When true and if `payment_source.payment_response` is present, the payment method is rendered as an
   * `Accordion` item that opens to show more details on the transaction. The `variant` and `actionButton`
   * props are then ignored.
   */
  showPaymentResponse?: boolean
  /**
   * Defines the style of the component. Default is `boxed`, with a light gray background and rounded corners.
   */
  variant?: "plain" | "boxed"
  /**
   * This will render a button on the right side of the row.
   */
  actionButton?: ReactNode
}

/**
 * Show info about the payment method from the given Order or CustomerPaymentSource.
 */
export const ResourcePaymentMethod: FC<ResourcePaymentMethodProps> = ({
  resource,
  showPaymentResponse = false,
  variant = "boxed",
  actionButton,
}) => {
  const { t } = useTranslation()
  const { user } = useTokenProvider()
  const details = getPaymentInstrumentDetails(resource)
  const { paymentMethodName } = details

  const avatarSrc = paymentMethodLogoSrc(
    resource.payment_method?.payment_source_type ??
      resource.payment_source?.type,
  )

  const paymentResponse =
    resource.payment_source != null &&
    "payment_response" in resource.payment_source &&
    !isEmpty(resource.payment_source.payment_response)
      ? resource.payment_source.payment_response
      : null

  const updatedAt = resource.payment_source?.updated_at
  // a span: in the accordion it is rendered inside the item's `<button>`
  const updatedLabel = updatedAt != null && updatedAt !== "" && (
    <Text size="small" variant="info" className="block">
      {t("common.updated")}{" "}
      {lowerFirst(
        formatDate({
          format: "full",
          isoDate: updatedAt,
          timezone: user?.timezone,
          locale: user?.locale,
        }),
      )}
    </Text>
  )

  if (paymentMethodName == null) {
    return null
  }

  if (paymentResponse != null && showPaymentResponse) {
    return (
      <Accordion>
        <Accordion.Item
          header={
            <span className="flex gap-4 items-center">
              <img src={avatarSrc} alt="" className="h-8" />
              <span className="block">
                <PaymentMethodLabel
                  {...details}
                  paymentMethodName={paymentMethodName}
                />{" "}
                {updatedLabel}
              </span>
            </span>
          }
        >
          {/* long values (ids, nested JSON) wrap anywhere: only the height scrolls */}
          <div className="bg-white rounded p-4 font-mono text-sm wrap-anywhere overflow-y-auto max-h-48">
            {Object.entries(paymentResponse).map(([key, value]) => (
              <div key={key}>
                <span className="font-bold">{key}: </span>
                <span className="font-medium text-xs">
                  {typeof value === "string" || typeof value === "number"
                    ? value
                    : typeof value === "boolean"
                      ? `${value}`
                      : JSON.stringify(value).replaceAll(",", ", ")}
                </span>
              </div>
            ))}
          </div>
        </Accordion.Item>
      </Accordion>
    )
  }

  return (
    <div
      className={cn({
        "bg-gray-50 rounded px-4": variant === "boxed",
      })}
    >
      <div className="flex gap-4 py-[14px] items-center">
        <img src={avatarSrc} alt={paymentMethodName} className="h-8" />
        <div className="flex gap-4 items-center justify-between w-full">
          <div>
            <PaymentMethodLabel
              {...details}
              paymentMethodName={paymentMethodName}
            />
            {updatedLabel}
          </div>
          {actionButton != null && !showPaymentResponse && <>{actionButton}</>}
        </div>
      </div>
    </div>
  )
}

/**
 * The payment method name, followed by the card details when known. Spans
 * only: in the accordion it is rendered inside the item's `<button>`.
 */
const PaymentMethodLabel: FC<
  ReturnType<typeof getPaymentInstrumentDetails> & { paymentMethodName: string }
> = ({
  paymentMethodName,
  cardType,
  issuerType,
  cardLastDigits,
  cardExpiry,
}) => {
  const { t } = useTranslation()

  if (issuerType == null) {
    return (
      <Text weight="semibold" size="small">
        {paymentMethodName}
      </Text>
    )
  }

  return (
    <span className="block">
      <Text weight="semibold" size="small">
        {paymentMethodName}
      </Text>
      <Text>{" · "}</Text>
      <Text weight="regular" size="small">
        {cardType != null ? (
          <span>
            {cardType} {issuerType}
            {cardLastDigits != null && (
              <span className="inline-block ml-2">{cardLastDigits}</span>
            )}
            {cardExpiry != null && (
              <span className="inline-block ml-1">
                {`${t("common.card_expires")} `}
                {cardExpiry}
              </span>
            )}
          </span>
        ) : (
          issuerType
        )}
      </Text>
    </span>
  )
}

const paymentInstrumentType = z.object({
  issuer_type: z.string(),
  card_type: z
    .string()
    .optional()
    .transform((brand) => {
      if (brand == null) {
        return brand
      }

      return brand
        .toLowerCase()
        .split(" ")
        .map((word) => {
          const firstLetter = word.charAt(0).toUpperCase()
          const rest = word.slice(1).toLowerCase()

          return firstLetter + rest
        })
        .join(" ")
    }),
  card_last_digits: z.string().optional(),
  card_expiry_month: z.string().optional(),
  card_expiry_year: z.string().optional(),
})

/**
 * Retrieve the logo URL based on the payment source type.
 */
function paymentMethodLogoSrc(
  type?: PaymentMethod["payment_source_type"],
): string {
  const assetsUrl =
    "https://data.commercelayer.app/assets/images/icons/credit-cards/color"

  const logos: Record<PaymentMethod["payment_source_type"], string> = {
    adyen_payments: `${assetsUrl}/adyen.svg`,
    axerve_payments: `${assetsUrl}/axerve.svg`,
    braintree_payments: `${assetsUrl}/braintree.svg`,
    checkout_com_payments: `${assetsUrl}/checkout_com.svg`,
    external_payments: `${assetsUrl}/external.svg`,
    klarna_payments: `${assetsUrl}/klarna.svg`,
    paypal_payments: `${assetsUrl}/paypal.svg`,
    satispay_payments: `${assetsUrl}/satispay.svg`,
    stripe_payments: `${assetsUrl}/stripe.svg`,
    wire_transfers: `${assetsUrl}/manual.svg`,
  }

  const defaultLogo = `${assetsUrl}/credit-card.svg`
  if (type == null) {
    return defaultLogo
  }
  return logos[type] ?? defaultLogo
}

/**
 * @deprecated `ResourcePaymentMethod` shows the logo, and no dashboard app needs
 * the url on its own. It will be removed in a future major release.
 */
export const getPaymentMethodLogoSrc = paymentMethodLogoSrc

/**
 * Extracts the payment method name from a customer payment source.
 * It first tries to get it from the first payment method found in `payment_source.payment_methods` (if available).
 * Otherwise it tries to get it from a custom mapping of user-friendly names from the `payment_source.type`.
 */
function getPaymentMethodNameFromCustomerPaymentSource(
  customerPaymentSource: CustomerPaymentSource,
): string | undefined {
  const paymentSourceTypeNiceName = {
    adyen_payments: "Adyen",
    axerve_payments: "Axerve",
    braintree_payments: "Braintree",
    checkout_com_payments: "Checkout.com",
    klarna_payments: "Klarna",
    paypal_payments: "Paypal",
    satispay_payments: "Satispay",
    stripe_payments: "Stripe",
  }

  const paymentSource = customerPaymentSource.payment_source
  const paymentMethod =
    paymentSource != null &&
    "payment_methods" in paymentSource &&
    Array.isArray(paymentSource.payment_methods) &&
    paymentSource.payment_methods[0] != null
      ? (paymentSource.payment_methods[0] as PaymentMethod)
      : undefined

  const paymentMethodName =
    paymentMethod?.name ??
    paymentSourceTypeNiceName[
      paymentSource?.type as keyof typeof paymentSourceTypeNiceName
    ]

  return paymentMethodName
}

/**
 * Extracts payment instrument details from an Order or CustomerPaymentSource resource.
 * Returns individual parts, all of which may be `undefined` if not available.
 */
export function getPaymentInstrumentDetails(resource: PaymentMethodResource): {
  paymentMethodName: string | undefined
  cardType: string | undefined
  issuerType: string | undefined
  cardLastDigits: string | undefined
  cardExpiry: string | undefined
} {
  const rawName =
    "payment_method" in resource
      ? resource.payment_method?.name
      : resource.type === "customer_payment_sources"
        ? getPaymentMethodNameFromCustomerPaymentSource(resource)
        : undefined
  const paymentMethodName = rawName ?? undefined

  const paymentInstrument = paymentInstrumentType.safeParse(
    resource.payment_source?.payment_instrument,
  )

  if (!paymentInstrument.success) {
    return {
      paymentMethodName,
      cardType: undefined,
      issuerType: undefined,
      cardLastDigits: undefined,
      cardExpiry: undefined,
    }
  }

  const {
    card_type,
    issuer_type,
    card_last_digits,
    card_expiry_month,
    card_expiry_year,
  } = paymentInstrument.data

  return {
    paymentMethodName,
    cardType: card_type,
    issuerType: issuer_type,
    cardLastDigits:
      card_last_digits != null ? `··${card_last_digits}` : undefined,
    cardExpiry:
      card_expiry_month != null && card_expiry_year != null
        ? `${card_expiry_month}/${card_expiry_year.slice(2)}`
        : undefined,
  }
}
