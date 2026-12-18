import {
  fireEvent,
  type RenderResult,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { CopyToClipboard } from "./CopyToClipboard"

interface SetupProps {
  id: string
  value: string
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ id, value }: SetupProps): SetupResult => {
  const utils = render(<CopyToClipboard data-testid={id} value={value} />)
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("CopyToClipboard", () => {
  test("Should be rendered with copy button", () => {
    const { element, getByText, getByTestId } = setup({
      id: "my-value",
      value: "ABCD1234",
    })
    expect(element).toBeInTheDocument()
    expect(getByText("ABCD1234")).toBeInTheDocument()
    expect(getByTestId("copy-value-button")).toBeInTheDocument()
  })

  test("Should display a dash and no button when value is empty or undefined", () => {
    const { element, getByTestId } = setup({
      id: "my-value",
      value: "",
    })
    expect(element).toBeInTheDocument()
    expect(getByTestId("empty-string")).toBeInTheDocument()
    expect(element.querySelector('[data-testid="copy-value-button"]')).toBe(
      null,
    )
  })
})

describe("CopyToClipboard click", () => {
  // mocking clipboard
  const initialClipboard = global.navigator.clipboard
  beforeEach(() => {
    let clipboardValue = ""
    ;(global.navigator as any).clipboard = {
      writeText: vi.fn((text: string) => {
        clipboardValue = text
      }),
      readText: vi.fn(() => {
        return clipboardValue
      }),
    }
  })

  afterEach(() => {
    vi.resetAllMocks()
    // restore the property that was replaced, not the whole `navigator`
    ;(global.navigator as any).clipboard = initialClipboard
  })

  test("Should copy text into clipboard", async () => {
    const value = "BEANIEXXFFFFFF000000XXXX"

    const { container, getByTestId } = render(
      <CopyToClipboard data-testid="my-value" value={value} />,
    )

    expect(container).toBeInTheDocument()
    expect(navigator.clipboard.readText()).toBe("")

    fireEvent.click(getByTestId("copy-value-button"))
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toBeCalledTimes(1)
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(value)
      expect(navigator.clipboard.readText()).toBe(value)
    })
  })

  // the light `green` was 1.83:1 on white, below the 3:1 of a graphic (WCAG 1.4.11)
  test("Should confirm the copy with a dark green check", async () => {
    const { container, getByTestId } = render(
      <CopyToClipboard value="abc-123" />,
    )

    fireEvent.click(getByTestId("copy-value-button"))
    await waitFor(() => {
      expect(container.querySelector("svg.text-green-700")).not.toBeNull()
    })
    expect(container.querySelector("svg.text-green")).toBeNull()
  })
})

describe("CopyToClipboard button", () => {
  test("Should be named", () => {
    render(<CopyToClipboard value="abc-123" showValue={false} />)
    expect(
      screen.getByRole("button", { name: "common.copy_to_clipboard" }),
    ).toBeInTheDocument()
  })
})
