import { render } from "@testing-library/react"
import { ButtonFilter } from "./ButtonFilter"

describe("ButtonFilter", () => {
  const mockedConsoleLog = vi.spyOn(console, "log").mockImplementation(() => {})

  afterEach(() => {
    vi.clearAllMocks()
  })

  test("Should be rendered", () => {
    const { container } = render(<ButtonFilter label="Filter" />)
    expect(container).toBeVisible()
  })

  // gray-500 on the gray-100 background was 4.47:1, below 4.5:1 (WCAG 1.4.3)
  test("Should use gray-600 text on its gray background", () => {
    const { getByTestId } = render(<ButtonFilter label="Filter" />)
    const wrapper = getByTestId("ButtonFilter-main").parentElement
    expect(wrapper).toHaveClass("text-gray-600")
    expect(wrapper).not.toHaveClass("text-gray-500")
  })

  test("Should render only the main button", () => {
    const { getByTestId, queryByTestId } = render(
      <ButtonFilter
        label="Filter"
        onClick={() => {
          console.log("main-button-clicked")
        }}
      />,
    )
    expect(getByTestId("ButtonFilter-main")).toBeVisible()
    expect(queryByTestId("ButtonFilter-remove")).toBe(null)
    getByTestId("ButtonFilter-main").click()
    expect(mockedConsoleLog).toHaveBeenCalledWith("main-button-clicked")
  })

  test("Should render optional remove button ", () => {
    const { getByTestId } = render(
      <ButtonFilter
        label="Filter"
        onRemoveRequest={() => {
          console.log("remove-request")
        }}
      />,
    )
    expect(getByTestId("ButtonFilter-main")).toBeVisible()
    expect(getByTestId("ButtonFilter-remove")).toBeVisible()
    getByTestId("ButtonFilter-remove").click()
    expect(mockedConsoleLog).toHaveBeenCalledWith("remove-request")
  })

  test("Should render left icon when passed as prop", () => {
    const { getByTestId } = render(
      <ButtonFilter label="Filter" icon="funnelSimple" />,
    )
    expect(getByTestId("ButtonFilter-icon")).toBeVisible()
  })
})
