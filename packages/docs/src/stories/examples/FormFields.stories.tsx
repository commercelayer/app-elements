import type { Meta, StoryFn } from "@storybook/react-vite"
import { type JSX, useState } from "react"
import { CoreSdkProvider } from "#providers/CoreSdkProvider"
import { MockTokenProvider as TokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { Spacer } from "#ui/atoms/Spacer"
import { Text } from "#ui/atoms/Text"
import { SearchBar } from "#ui/composite/SearchBar"
import { Input } from "#ui/forms/Input"
import { InputCheckbox } from "#ui/forms/InputCheckbox"
import { InputCheckboxGroup } from "#ui/forms/InputCheckboxGroup"
import { InputCurrency } from "#ui/forms/InputCurrency"
import { InputCurrencyRange } from "#ui/forms/InputCurrencyRange"
import { InputDate } from "#ui/forms/InputDate"
import { InputDateRange } from "#ui/forms/InputDateRange"
import { InputRadioGroup } from "#ui/forms/InputRadioGroup"
import { InputResourceGroup } from "#ui/forms/InputResourceGroup"
import { InputSelect } from "#ui/forms/InputSelect"
import { InputSimpleSelect } from "#ui/forms/InputSimpleSelect"
import { InputSpinner } from "#ui/forms/InputSpinner"
import { InputSwitch } from "#ui/forms/InputSwitch"
import { InputTextArea } from "#ui/forms/InputTextArea"
import { InputToggleButton } from "#ui/forms/InputToggleButton"

/**
 * Every form field one below the other, to compare their borders,
 * placeholders and text in one place.
 */
const setup: Meta = {
  title: "Examples/Form fields",
  parameters: {
    layout: "padded",
  },
}
export default setup

export const Default: StoryFn = (): JSX.Element => {
  const [format, setFormat] = useState("json")
  const [date, setDate] = useState<Date | null>(null)
  const [range, setRange] = useState<[Date | null, Date | null]>([null, null])
  const [status, setStatus] = useState<any>("paid")
  const [markets, setMarkets] = useState<string[]>([])

  return (
    <div style={{ maxWidth: 480, paddingBottom: "12rem" }}>
      <Spacer bottom="6">
        <SearchBar onSearch={() => {}} placeholder="Search orders..." />
      </Spacer>
      <Spacer bottom="6">
        <SearchBar
          onSearch={() => {}}
          placeholder="Search orders..."
          variant="outline"
        />
      </Spacer>
      <Spacer bottom="6">
        <Input label="Name" name="name" placeholder="Your name" />
      </Spacer>
      <Spacer bottom="6">
        <Input label="Percentage" name="percentage" type="number" suffix="%" />
      </Spacer>
      <Spacer bottom="6">
        <InputTextArea label="Notes" name="notes" placeholder="Add a note..." />
      </Spacer>
      <Spacer bottom="6">
        <InputSelect
          label="Market"
          name="market"
          placeholder="Select a market..."
          initialValues={[
            { label: "Europe", value: "europe" },
            { label: "USA", value: "usa" },
          ]}
          onSelect={() => {}}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputSimpleSelect
          label="Export format"
          name="format"
          value={format}
          options={[
            { label: "JSON", value: "json" },
            { label: "CSV", value: "csv" },
          ]}
          onChange={(event) => {
            setFormat(event.currentTarget.value)
          }}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputDate label="Shipping date" value={date} onChange={setDate} />
      </Spacer>
      <Spacer bottom="6">
        <InputDateRange
          label="Date range"
          fromPlaceholder="Start date..."
          toPlaceholder="End date..."
          value={range}
          onChange={setRange}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputCurrency
          label="Amount"
          name="amount"
          currencyCode="EUR"
          onChange={() => {}}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputCurrencyRange
          label="Price range"
          currencyList={["EUR", "USD"]}
          defaultCurrency="EUR"
          onChange={() => {}}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputSpinner
          label="Quantity"
          defaultValue={1}
          min={1}
          onChange={() => {}}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputToggleButton
          label="Status"
          mode="single"
          value={status}
          onChange={setStatus}
          options={[
            { value: "authorized", label: "Authorized" },
            { value: "paid", label: "Paid" },
            { value: "voided", label: "Voided" },
          ]}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputRadioGroup
          title="Store"
          name="store"
          viewMode="simple"
          onChange={() => {}}
          options={[
            {
              value: "NY",
              content: <Text weight="semibold">New York</Text>,
            },
            { value: "MI", content: <Text weight="semibold">Milan</Text> },
          ]}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputCheckboxGroup
          title="Items"
          defaultValues={[{ value: "bib" }]}
          onChange={() => {}}
          options={[
            {
              value: "bib",
              content: <Text weight="semibold">Gray Baby Bib</Text>,
            },
            {
              value: "hat",
              content: <Text weight="semibold">Black Baseball Hat</Text>,
            },
            {
              value: "hoodie",
              content: <Text weight="semibold">Black Hoodie</Text>,
            },
          ]}
        />
      </Spacer>
      <Spacer bottom="6">
        <InputRadioGroup
          title="Shipping method"
          name="shipping-method"
          onChange={() => {}}
          options={[
            {
              value: "standard",
              content: <Text weight="semibold">Standard · 48h</Text>,
            },
            {
              value: "express",
              content: <Text weight="semibold">Express · 24h</Text>,
            },
          ]}
        />
      </Spacer>
      <Spacer bottom="6">
        <TokenProvider kind="integration" appSlug="orders" devMode>
          <CoreSdkProvider>
            <InputResourceGroup
              title="Markets"
              resource="markets"
              fieldForLabel="name"
              fieldForValue="id"
              searchBy="name_cont"
              sortBy={{ attribute: "name", direction: "asc" }}
              previewLimit={3}
              defaultValues={markets}
              onChange={setMarkets}
            />
          </CoreSdkProvider>
        </TokenProvider>
      </Spacer>
      <Spacer bottom="6">
        <InputCheckbox>Send a confirmation email</InputCheckbox>
      </Spacer>
      <InputSwitch name="sound-on" label="Sound on" />
    </div>
  )
}
