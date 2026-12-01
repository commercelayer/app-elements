import { act, render, screen } from "@testing-library/react"
import { ToastContainer, toast } from "./Toast"

describe("Toast", () => {
  test("Should name the close button", async () => {
    render(<ToastContainer />)
    act(() => {
      toast("Saved")
    })
    expect(
      await screen.findByRole("button", { name: "common.close" }),
    ).toBeInTheDocument()
  })
})
