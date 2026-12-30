import { type RenderResult, render } from "@testing-library/react"
import { EmptyState, type EmptyStateProps } from "./EmptyState"
import { Section } from "./Section"

interface SetupProps {
  id: string
  title: string
  description?: string
  icon?: EmptyStateProps["icon"]
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ id, ...rest }: SetupProps): SetupResult => {
  const utils = render(<EmptyState data-testid={id} {...rest} />)
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("EmptyState", () => {
  test("Should be rendered", () => {
    const { element, getByText } = setup({
      id: "my-element",
      title: "Your list is empty",
    })
    expect(element).toBeInTheDocument()
    expect(getByText("Your list is empty")).toBeInTheDocument()
  })

  test("Should render optional description ", () => {
    const { element, getByText } = setup({
      id: "my-element",
      title: "Your list is empty",
      description: "Lorem impsum",
    })
    expect(element).toBeInTheDocument()
    expect(getByText("Your list is empty")).toBeInTheDocument()
    expect(getByText("Lorem impsum")).toBeInTheDocument()
  })

  test("Should render the icon above the title", () => {
    const { element, getByText } = setup({
      id: "my-element",
      title: "No custom apps yet",
      description: "Build tailored views",
      icon: "cardsThree",
    })
    expect(element).toBeInTheDocument()
    expect(getByText("No custom apps yet")).toBeInTheDocument()
    expect(getByText("Build tailored views")).toBeInTheDocument()
    expect(element.querySelector("svg + h2")).toHaveTextContent(
      "No custom apps yet",
    )
  })

  test("Should use an h2 title outside a titled Section", () => {
    const { getByRole } = render(<EmptyState title="No orders yet" />)
    expect(getByRole("heading", { name: "No orders yet" }).tagName).toBe("H2")
  })

  test("Should use an h3 title inside a titled Section", () => {
    const { getByRole } = render(
      <Section title="Orders">
        <EmptyState title="No orders yet" />
      </Section>,
    )
    expect(getByRole("heading", { name: "No orders yet" }).tagName).toBe("H3")
  })

  test("Should keep an h2 title inside a Section without title", () => {
    const { getByRole } = render(
      <Section>
        <EmptyState title="No orders yet" />
      </Section>,
    )
    expect(getByRole("heading", { name: "No orders yet" }).tagName).toBe("H2")
  })

  test("Should use the titleTag when set", () => {
    const { getByRole } = render(
      <Section title="Orders">
        <EmptyState title="No orders yet" titleTag="h2" />
      </Section>,
    )
    expect(getByRole("heading", { name: "No orders yet" }).tagName).toBe("H2")
  })
})
