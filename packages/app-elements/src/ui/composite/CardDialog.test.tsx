import { render, screen } from "@testing-library/react"
import { CardDialog } from "./CardDialog"

describe("CardDialog", () => {
  test("Should name the close button", () => {
    render(<CardDialog title="Shipping" onClose={() => {}} />)
    expect(
      screen.getByRole("button", { name: "common.close" }),
    ).toBeInTheDocument()
  })
})
