import { type RenderResult, render } from "@testing-library/react"
import { MockTokenProvider } from "#providers/TokenProvider/MockTokenProvider"
import { PageLayout, type PageLayoutProps } from "./PageLayout"

interface SetupProps extends Omit<PageLayoutProps, "children"> {
  id: string
}

type SetupResult = RenderResult & {
  element: HTMLElement
}

const setup = ({ id, ...rest }: SetupProps): SetupResult => {
  const utils = render(
    <PageLayout data-testid={id} {...rest}>
      <div>Content...</div>
    </PageLayout>,
  )
  const element = utils.getByTestId(id)
  return {
    element,
    ...utils,
  }
}

describe("PageLayout", () => {
  test("Should be rendered", () => {
    const { element } = setup({
      title: "Page title",
      id: "my-page",
    })
    expect(element).toBeInTheDocument()
    expect(element).toMatchSnapshot()
  })

  test("Should render test mode badge", () => {
    const { getByText } = setup({
      title: "Page title",
      id: "my-page",
      mode: "test",
    })
    expect(getByText("TEST DATA")).toBeInTheDocument()
  })

  // the badge went missing from the list pages when they moved off
  // `HomePageLayout`, which was passing the mode on their behalf
  test("Should take the mode from the token when the page passes none", () => {
    const { getByText } = render(
      <MockTokenProvider kind="integration" appSlug="orders" devMode>
        <PageLayout title="Page title">
          <div>Content...</div>
        </PageLayout>
      </MockTokenProvider>,
    )
    expect(getByText("TEST DATA")).toBeInTheDocument()
  })

  describe("main landmark of a page with a sidebar", () => {
    const page = (
      <PageLayout title="Page title" sidebar={<div>Sidebar</div>}>
        <div>Content...</div>
      </PageLayout>
    )

    test("Should be the column beside the sidebar on a standalone page", () => {
      const { getByRole } = render(page)
      expect(getByRole("main")).toHaveTextContent("Content...")
    })

    test("Should be left to the dashboard, which provides its own", () => {
      const { queryByRole, getByText } = render(
        <MockTokenProvider
          kind="integration"
          appSlug="orders"
          devMode
          isInDashboard
        >
          {page}
        </MockTokenProvider>,
      )
      expect(getByText("Content...")).toBeInTheDocument()
      expect(queryByRole("main")).toBeNull()
    })

    test("Should not be rendered inside an overlay", () => {
      const { queryByRole, getByText } = render(
        <PageLayout title="Page title" sidebar={<div>Sidebar</div>} overlay>
          <div>Content...</div>
        </PageLayout>,
      )
      expect(getByText("Content...")).toBeInTheDocument()
      expect(queryByRole("main")).toBeNull()
    })
  })
})
