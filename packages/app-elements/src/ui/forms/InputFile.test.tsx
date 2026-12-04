import { type RenderResult, render } from "@testing-library/react"
import type { SetRequired } from "type-fest"
import { InputFile } from "./InputFile"

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({
  id,
  label,
  title,
}: SetRequired<Parameters<typeof InputFile>[0], "id">): SetupResult => {
  const utils = render(
    <InputFile data-testid={id} title={title} label={label} />,
  )
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("InputFile", () => {
  test("Should be rendered", () => {
    const { element, getByText } = setup({
      id: "some-label",
      label: "Upload your avatar",
      title: "Select a jpg file to upload",
    })
    expect(element).toBeInTheDocument()
    expect(getByText("Upload your avatar")).toBeInTheDocument()
    expect(getByText("Select a jpg file to upload")).toBeInTheDocument()
  })

  test("Should render an input type=file", () => {
    const { element } = setup({
      id: "some-label",
      label: "Upload your avatar",
      title: "Select a jpg file to upload",
    })
    expect(element.getAttribute("type")).toBe("file")
  })
})

describe("InputFile accessibility", () => {
  test("Should be named by the title when there is no label", () => {
    const { getByLabelText } = render(
      <InputFile title="Select a CSV or JSON file to upload" />,
    )
    const input = getByLabelText("Select a CSV or JSON file to upload")
    expect(input.getAttribute("type")).toBe("file")
    expect(input).not.toHaveAttribute("aria-describedby")
  })

  test("Should be named by the label and described by the title", () => {
    const { getByLabelText } = render(
      <InputFile label="File upload" title="Select a jpg file to upload" />,
    )
    const input = getByLabelText("File upload")
    expect(input).not.toHaveAttribute("aria-labelledby")
    expect(input).toHaveAccessibleDescription("Select a jpg file to upload")
  })

  test("Should keep a name that is passed", () => {
    const { getByLabelText } = render(
      <InputFile aria-label="Avatar" title="Select a jpg file to upload" />,
    )
    expect(getByLabelText("Avatar")).not.toHaveAttribute("aria-labelledby")
  })

  test("Should keep the title after a passed description and before the feedback", () => {
    const { getByLabelText } = render(
      <>
        <span id="extra">Max 10MB</span>
        <InputFile
          label="File upload"
          title="Select a jpg file to upload"
          aria-describedby="extra"
          feedback={{ variant: "danger", message: "Required field" }}
        />
      </>,
    )
    expect(getByLabelText("File upload")).toHaveAccessibleDescription(
      "Max 10MB Select a jpg file to upload Required field",
    )
  })

  test("Should have the file input as the only focusable element", () => {
    const { container } = render(
      <InputFile title="Select a CSV or JSON file to upload" />,
    )
    const focusable = container.querySelectorAll(
      "button, a[href], input, [tabindex]",
    )
    expect(focusable).toHaveLength(1)
    expect(focusable[0]).toHaveAttribute("type", "file")
  })
})
