import { render, screen } from "@testing-library/react"
import { CardDialog } from "./CardDialog"

describe("CardDialog", () => {
  test("Should name the close button", () => {
    render(<CardDialog title="Shipping" onClose={() => {}} />)
    expect(
      screen.getByRole("button", { name: "common.close" }),
    ).toBeInTheDocument()
  })

  test("Should show nothing on hover without `closeLabel`", () => {
    render(<CardDialog title="Shipping" onClose={() => {}} />)
    expect(
      screen.getByRole("button", { name: "common.close" }),
    ).not.toHaveAttribute("title")
  })

  test("Should name the close button after `closeLabel`", () => {
    render(
      <CardDialog
        title="Parcel"
        onClose={() => {}}
        closeLabel="Remove parcel"
      />,
    )
    const button = screen.getByRole("button", { name: "Remove parcel" })
    expect(button).toHaveAttribute("title", "Remove parcel")
  })
})
