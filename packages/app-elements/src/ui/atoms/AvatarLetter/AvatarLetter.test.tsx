import { render } from "@testing-library/react"
import { AvatarLetter } from "./AvatarLetter"
import { getWhiteContrastRatio } from "./colors"

describe("AvatarLetter", () => {
  it("when the `text` is composed of more than one word, it will use the initials from the first two words.", () => {
    const { getByText } = render(<AvatarLetter text="Commerce Layer" />)
    expect(getByText("CL")).toBeInTheDocument()
  })

  it("when the `text` is composed of one single word, it will use the first two chars of the text.", () => {
    const { getByText } = render(<AvatarLetter text="Doe" />)
    expect(getByText("DO")).toBeInTheDocument()
  })

  // the `min-*` classes matter as much as the `w`/`h` ones: without them the
  // circle is squashed when used as a flex child next to text
  it("renders at 42px by default.", () => {
    const { getByText } = render(<AvatarLetter text="Doe" />)
    expect(getByText("DO")).toHaveClass(
      "w-[42px]",
      "h-[42px]",
      "min-w-[42px]",
      "min-h-[42px]",
    )
  })

  it("renders at 36px when `size` is medium.", () => {
    const { getByText } = render(<AvatarLetter text="Doe" size="medium" />)
    expect(getByText("DO")).toHaveClass(
      "w-[36px]",
      "h-[36px]",
      "min-w-[36px]",
      "min-h-[36px]",
    )
  })

  // #1427: white initials are unreadable on the three pastel backgrounds, so the
  // component must switch to gray-800 there and keep white elsewhere.
  it("uses gray-800 initials on the pastel backgrounds.", () => {
    const cases: Array<[string, string]> = [
      ["Ada Lovelace", "#FFCC80"],
      ["Diana", "#9CB1FF"],
      ["Alice", "#BBBEBE"],
    ]
    for (const [text, backgroundColor] of cases) {
      let captured: { backgroundColor: string; textColor: string } | undefined
      render(
        <AvatarLetter text={text}>
          {(values) => {
            captured = values
            return <span>{values.initials}</span>
          }}
        </AvatarLetter>,
      )
      expect(captured?.backgroundColor).toBe(backgroundColor)
      expect(captured?.textColor).toBe("#282929")
    }
  })

  it("keeps white initials where white clears 4.5:1.", () => {
    let captured: { backgroundColor: string; textColor: string } | undefined
    render(
      <AvatarLetter text="Doe">
        {(values) => {
          captured = values
          return <span>{values.initials}</span>
        }}
      </AvatarLetter>,
    )
    expect(getWhiteContrastRatio(captured!.backgroundColor)).toBeGreaterThanOrEqual(4.5)
    expect(captured?.textColor).toBe("white")
  })

  it("applies the readable colour to the rendered initials.", () => {
    const { getByText } = render(<AvatarLetter text="Ada Lovelace" />)
    expect(getByText("AL")).toHaveStyle({ color: "#282929" })
  })
})
