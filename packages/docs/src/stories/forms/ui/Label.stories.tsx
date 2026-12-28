import type { Meta, StoryFn } from "@storybook/react-vite"
import { Input } from "#ui/forms/Input"
import { Label } from "#ui/forms/Label"
import { Legend } from "#ui/forms/Legend"

/**
 * The caption of a field. The inputs render their own from the `label` prop:
 * use `Label` directly only for a control that has none.
 */
const setup: Meta<typeof Label> = {
  title: "Forms/ui/Label",
  component: Label,
  parameters: {
    layout: "padded",
  },
}
export default setup

export const Default: StoryFn<typeof Label> = (args) => (
  <div>
    <Label {...args} htmlFor="name" gap>
      Name
    </Label>
    <Input id="name" />
  </div>
)

/**
 * `Legend` is the caption of a `<fieldset>` that groups several fields. It is
 * styled like `Label`.
 */
export const LegendInFieldset: StoryFn = () => (
  <fieldset>
    <Legend gap>More options</Legend>
    <Input label="Reference" />
  </fieldset>
)
