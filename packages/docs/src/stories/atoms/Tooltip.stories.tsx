import type { Meta, StoryFn } from "@storybook/react-vite"
import { useRef } from "react"
import { Button } from "#ui/atoms/Button"
import { Icon } from "#ui/atoms/Icon"
import { Text } from "#ui/atoms/Text"
import { Tooltip, type TooltipRefProps } from "#ui/atoms/Tooltip"

const setup: Meta<typeof Tooltip> = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "padded",
  },
  decorators: [
    (Story) => (
      <div
        style={{
          padding: "50px",
        }}
      >
        <Story />
      </div>
    ),
  ],
}
export default setup

const Template: StoryFn<typeof Tooltip> = (args) => <Tooltip {...args} />

export const Default = Template.bind({})
Default.args = {
  label: "Hover me",
  content: "This is a tooltip.",
}

/**
 * Both label and content can be any ReactNode.
 **/
export const WithCustomElements = Template.bind({})
WithCustomElements.args = {
  label: <Icon name="info" className="inline" weight="bold" size={20} />,
  content: (
    <div>
      <Text variant="warning" tag="div" weight="bold">
        <Icon
          name="folderOpen"
          style={{
            display: "inline-block",
          }}
        />{" "}
        I'm a JSX element
      </Text>
    </div>
  ),
}

/**
 * The tooltip also opens when the label gets the keyboard focus, and Esc closes it.
 * A label that is already focusable, such as a button, keeps its own Tab stop;
 * any other label, a disabled button included, takes one.
 **/
export const WithFocusableLabel: StoryFn<typeof Tooltip> = () => (
  <div className="flex gap-4">
    <Tooltip
      label={
        <Button variant="secondary" size="small">
          Archive
        </Button>
      }
      content="Archived orders can be restored."
    />
    <Tooltip
      label={
        <Button variant="secondary" size="small" disabled>
          Remove
        </Button>
      }
      content="Can't remove the last item"
    />
  </div>
)

/**
 * Tooltip works by default as inline element, so it can be part of a sentence.
 **/
export const Inline: StoryFn<typeof Tooltip> = (_args) => (
  <div>
    We can have an{" "}
    <Tooltip
      // biome-ignore lint/a11y/useValidAnchor: Just for testing purpose
      label={<a>inline tooltip</a>}
      content="Lorem ipsum is a placeholder text commonly used."
      direction="top"
    />{" "}
    as part of a sentence.
  </div>
)

/**
 * Tooltip can be also controller by passing a React ref and using its custom `open` and `close` method.
 *
 * In this example we are controlling the opening/closing when hovering the parent element.
 * */
export const ControlledRef: StoryFn<typeof Tooltip> = () => {
  const ref = useRef<TooltipRefProps>(null)
  const open = (): void => ref.current?.open()
  const close = (): void => ref.current?.close()

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Just for testing purpose
    <div onMouseEnter={open} onMouseLeave={close}>
      Hover me{" "}
      <Tooltip
        label={<Icon name="info" className="inline" weight="bold" size={20} />}
        content='Tooltip arrow centered on the icon, but triggered from the entire parent "div".'
        direction="bottom-start"
        ref={ref}
      />{" "}
      to discover more.
    </div>
  )
}
