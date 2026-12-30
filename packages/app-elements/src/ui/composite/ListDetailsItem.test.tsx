import { type RenderResult, render } from "@testing-library/react"
import type { ReactNode } from "react"
import { ListDetailsItem } from "./ListDetailsItem"

interface SetupProps {
  id: string
  label: string
  children: ReactNode
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ id, ...rest }: SetupProps): SetupResult => {
  const utils = render(<ListDetailsItem data-testid={id} {...rest} />)
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("ListDetailsItem", () => {
  test("Should be rendered", () => {
    const { element, getByText } = setup({
      id: "my-detail",
      label: "Foo",
      children: <div>Bar</div>,
    })
    expect(element).toBeVisible()
    expect(getByText("Foo")).toBeVisible()
    expect(getByText("Bar")).toBeVisible()
  })

  test('Should lay the row out for a card with `surface="card"`', () => {
    const { getByTestId, getByText } = render(
      <ListDetailsItem label="Billing cycle" surface="card">
        Monthly
      </ListDetailsItem>,
    )
    const row = getByTestId("list-details-item-Billing cycle")
    expect(row).toHaveClass("md:grid-cols-[220px_1fr]!", "last:border-b-0")
    expect(row).not.toHaveClass("md:grid-cols-[1fr_1.4fr]!")
    expect(getByText("Billing cycle")).toHaveClass("font-normal")
  })
})
