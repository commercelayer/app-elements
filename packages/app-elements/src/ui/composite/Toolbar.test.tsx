import { act, fireEvent, render, waitFor } from "@testing-library/react"
import { Toolbar, type ToolbarProps } from "./Toolbar"

const items = [
  {
    label: "Primary",
    size: "small",
    onClick: () => {
      console.log("Primary")
    },
  },
  {
    label: "Secondary",
    icon: "pulse",
    variant: "secondary",
    size: "small",
    onClick: () => {
      console.log("Secondary")
    },
  },
  {
    icon: "dotsThree",
    size: "small",
    variant: "secondary",
    dropdownItems: [
      [
        {
          label: "Edit",
          onClick: () => {
            console.log("Edit")
          },
        },
        {
          label: "Set metadata",
          onClick: () => {
            console.log("Set metadata")
          },
        },
      ],
      [
        {
          label: "Delete",
          onClick: () => {
            console.log("Delete")
          },
        },
      ],
    ],
  },
] satisfies ToolbarProps["items"]

describe("Toolbar", () => {
  it("Should not be rendered", () => {
    const { queryByTestId } = render(<Toolbar items={[]} />)
    expect(queryByTestId("toolbar")).not.toBeInTheDocument()
  })

  it("Should render items", async () => {
    const { queryAllByTestId, queryByTestId, getByText } = render(
      <Toolbar items={items} />,
    )

    expect(queryAllByTestId("toolbar-button").length).toEqual(2)
    expect(queryAllByTestId("toolbar-dropdown-button").length).toEqual(1)
    const dropDownButton = queryByTestId("toolbar-dropdown-button")
    if (dropDownButton != null) {
      act(() => {
        fireEvent.click(dropDownButton)
      })
      await waitFor(() => {
        expect(getByText("Edit")).toBeInTheDocument()
        expect(getByText("Set metadata")).toBeInTheDocument()
        expect(getByText("Delete")).toBeInTheDocument()
      })
    }
  })

  it("Should keep only the icon on mobile when `hideLabelOnMobile` is set", () => {
    const { getByTestId, getByText } = render(
      <Toolbar
        items={[
          {
            label: "New custom app",
            icon: "plus",
            size: "small",
            hideLabelOnMobile: true,
          },
        ]}
      />,
    )

    const button = getByTestId("toolbar-button")
    expect(button).toHaveAttribute("aria-label", "New custom app")
    expect(button.className).toContain("max-md:px-0")
    expect(getByText("New custom app").className).toContain("max-md:hidden")
  })

  it("Should show the label at every size by default", () => {
    const { getByTestId } = render(
      <Toolbar items={[{ label: "New", icon: "plus", size: "small" }]} />,
    )

    const button = getByTestId("toolbar-button")
    expect(button).not.toHaveAttribute("aria-label")
    expect(button.className).not.toContain("max-md:px-0")
    expect(button.querySelector("span.max-md\\:hidden")).toBeNull()
  })

  it("Should keep the `variant` of a dropdown item", async () => {
    const { getByTestId, getByRole } = render(
      <Toolbar
        items={[
          {
            icon: "dotsThree",
            size: "small",
            variant: "secondary",
            dropdownItems: [
              [
                { label: "Edit", onClick: () => {} },
                { label: "Delete", variant: "danger", onClick: () => {} },
              ],
            ],
          },
        ]}
      />,
    )

    act(() => {
      fireEvent.click(getByTestId("toolbar-dropdown-button"))
    })
    await waitFor(() => {
      expect(getByRole("menuitem", { name: "Delete" })).toHaveClass(
        "text-red-700!",
      )
    })
    expect(getByRole("menuitem", { name: "Edit" })).toHaveClass("text-black!")
  })

  test("Should name icon-only buttons", () => {
    const { getByRole } = render(
      <Toolbar
        items={[
          { icon: "code", "aria-label": "Inspect resource" },
          { icon: "dotsThree", dropdownItems: [[{ label: "Edit" }]] },
          {
            icon: "pencilSimple",
            "aria-label": "Options",
            dropdownItems: [[{ label: "Delete" }]],
          },
        ]}
      />,
    )
    expect(getByRole("button", { name: "Inspect resource" })).toBeVisible()
    expect(getByRole("button", { name: "common.more_actions" })).toBeVisible()
    expect(getByRole("button", { name: "Options" })).toBeVisible()
  })

  test("Should not rename a dropdown trigger with a visible label", () => {
    const { getByRole } = render(
      <Toolbar
        items={[{ label: "Actions", dropdownItems: [[{ label: "Edit" }]] }]}
      />,
    )
    expect(getByRole("button", { name: "Actions" })).not.toHaveAttribute(
      "aria-label",
    )
  })
})
