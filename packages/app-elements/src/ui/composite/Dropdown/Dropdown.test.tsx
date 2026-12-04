import { act, fireEvent, render } from "@testing-library/react"
import { Button } from "#ui/atoms/Button"
import { Dropdown, DropdownDivider, DropdownItem } from "#ui/composite/Dropdown"

const items = (
  <>
    <DropdownItem onClick={() => {}} icon="creditCard" label="Payments" />
    <DropdownItem
      onClick={() => {}}
      icon="keep-space" // no icon, keep same gap
      label="Items"
    />

    <DropdownDivider />
    <DropdownItem onClick={() => {}} icon="xCircle" label="Delete" />
  </>
)

describe("Dropdown", () => {
  test("Should use the provided Button when `dropdownLabel` is set to Button", () => {
    const { container, getByText, getAllByRole } = render(
      <Dropdown
        dropdownLabel={<Button>Open dropdown</Button>}
        dropdownItems={items}
      />,
    )

    expect(container).toMatchInlineSnapshot(`
      <div>
        <div
          class="relative"
        >
          <button
            aria-expanded="false"
            aria-haspopup="menu"
            class="font-medium whitespace-nowrap leading-5 inline-flex items-center gap-1 justify-center transition-opacity duration-500 button h-10 min-w-10 text-base px-4 rounded bg-black border border-black text-white hover:opacity-80"
            id="_r_0_"
          >
            Open dropdown
          </button>
        </div>
      </div>
    `)

    const button = getByText("Open dropdown")
    expect(button).not.toHaveClass("m-0 p-0 align-top")

    expect(getAllByRole("button").length).toEqual(1)
  })

  test("Should be rendering with default bottom-right position", () => {
    const { container, getByText } = render(
      <Dropdown dropdownLabel="open dropdown" dropdownItems={items} />,
    )
    fireEvent.click(getByText("open dropdown"))
    expect(container).toMatchSnapshot()
  })

  test("Should be rendering bottom-left", () => {
    const { container, getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        menuPosition="bottom-left"
        dropdownItems={<div />}
      />,
    )
    fireEvent.click(getByText("open dropdown"))
    expect(container).toMatchSnapshot()
  })

  test("Should be rendering top-left", () => {
    const { container, getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        menuPosition="top-left"
        dropdownItems={<div />}
      />,
    )
    fireEvent.click(getByText("open dropdown"))
    expect(container).toMatchSnapshot()
  })

  test("Should be rendering top-right", () => {
    const { container, getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        menuPosition="top-right"
        dropdownItems={<div />}
      />,
    )
    fireEvent.click(getByText("open dropdown"))
    expect(container).toMatchSnapshot()
  })

  test("Should close the menu when an item is clicked, by default", () => {
    const { getByText, queryByText } = render(
      <Dropdown dropdownLabel="open dropdown" dropdownItems={items} />,
    )
    fireEvent.click(getByText("open dropdown"))
    fireEvent.click(getByText("Payments"))
    expect(queryByText("Payments")).toBeNull()
  })

  test("Should keep the menu open on item click when `closeOnItemClick` is false", () => {
    const { getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={items}
        closeOnItemClick={false}
      />,
    )
    fireEvent.click(getByText("open dropdown"))
    fireEvent.click(getByText("Payments"))
    expect(getByText("Payments")).toBeVisible()
  })

  test("Should close on Escape and focus the trigger when `closeOnItemClick` is false", () => {
    const { getByText, queryByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={items}
        closeOnItemClick={false}
      />,
    )
    const trigger = getByText("open dropdown").closest("button")
    assertToBeDefined(trigger)
    fireEvent.click(trigger)
    fireEvent.keyDown(getByText("Payments"), { key: "Escape" })
    expect(queryByText("Payments")).toBeNull()
    expect(trigger).toHaveFocus()
  })

  test("Should close on Escape and focus the trigger with the default `closeOnItemClick`", () => {
    const { getByText, queryByText } = render(
      <Dropdown dropdownLabel="open dropdown" dropdownItems={items} />,
    )
    const trigger = getByText("open dropdown").closest("button")
    assertToBeDefined(trigger)
    fireEvent.click(trigger)
    // the item has focus: closing the menu unmounts it, and focus would fall
    // to `body` if nothing gave it back to the trigger
    getByText("Payments").closest("button")?.focus()
    fireEvent.keyDown(getByText("Payments"), { key: "Escape" })
    expect(queryByText("Payments")).toBeNull()
    expect(trigger).toHaveFocus()
  })

  test("Should name an icon-only trigger, so it does not read as a bare button", () => {
    const { getByRole } = render(
      <Dropdown dropdownLabel={<svg />} dropdownItems={items} />,
    )
    expect(
      getByRole("button", { name: "common.more_actions" }),
    ).toHaveAttribute("aria-haspopup", "menu")
  })

  test("Should leave a text trigger to name itself", () => {
    const { getByRole } = render(
      <Dropdown dropdownLabel="open dropdown" dropdownItems={items} />,
    )
    expect(getByRole("button", { name: "open dropdown" })).not.toHaveAttribute(
      "aria-label",
    )
  })

  test("Should stay open on an Escape already handled inside the menu", () => {
    const { getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        closeOnItemClick={false}
        dropdownItems={
          // biome-ignore lint/a11y/noStaticElementInteractions: test fixture that consumes Escape, as a drag handle does
          <div
            onKeyDown={(event) => {
              event.preventDefault()
            }}
            onKeyUp={(event) => {
              event.preventDefault()
            }}
          >
            <DropdownItem onClick={() => {}} label="Payments" />
          </div>
        }
      />,
    )
    fireEvent.click(getByText("open dropdown"))
    fireEvent.keyDown(getByText("Payments"), { key: "Escape" })
    fireEvent.keyUp(getByText("Payments"), { key: "Escape" })
    expect(getByText("Payments")).toBeVisible()
  })

  test("Should report each open and close to `onOpenChange`, and nothing on mount", () => {
    const onOpenChange = vi.fn()
    const { getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={items}
        onOpenChange={onOpenChange}
      />,
    )
    expect(onOpenChange).not.toHaveBeenCalled()

    fireEvent.click(getByText("open dropdown"))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    fireEvent.keyDown(getByText("Payments"), { key: "Escape" })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)

    fireEvent.click(getByText("open dropdown"))
    fireEvent.click(getByText("Payments"))
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
  })

  test("Should not report a close to `onOpenChange` when the menu was already closed", async () => {
    const onOpenChange = vi.fn()
    const { getByText } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={items}
        onOpenChange={onOpenChange}
      />,
    )
    const trigger = getByText("open dropdown").closest("button")
    assertToBeDefined(trigger)
    trigger.focus()
    trigger.blur()
    // the blur handler closes the menu on the next frame
    await act(
      async () =>
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            resolve()
          })
        }),
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe("Dropdown menu keyboard", () => {
  const openWith = (key: "Enter" | "ArrowDown" | "ArrowUp") => {
    const utils = render(
      <Dropdown dropdownLabel="open dropdown" dropdownItems={items} />,
    )
    const trigger = utils.getByRole("button", { name: "open dropdown" })
    trigger.focus()
    if (key === "Enter") {
      fireEvent.click(trigger)
    } else {
      fireEvent.keyDown(trigger, { key })
    }
    return { ...utils, trigger }
  }

  test("Should expose a menu named by its trigger, with menu items out of the Tab order", () => {
    const { getByRole, getAllByRole, trigger } = openWith("Enter")
    const menu = getByRole("menu", { name: "open dropdown" })
    expect(trigger).toHaveAttribute("aria-controls", menu.id)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    const menuItems = getAllByRole("menuitem")
    expect(menuItems.map((item) => item.textContent)).toEqual([
      "Payments",
      "Items",
      "Delete",
    ])
    for (const item of menuItems) {
      expect(item).toHaveAttribute("tabindex", "-1")
    }
  })

  test("Should move the focus to the first item when the menu opens", () => {
    const { getByRole } = openWith("Enter")
    expect(getByRole("menuitem", { name: "Payments" })).toHaveFocus()
  })

  test("Should open on the first item with ArrowDown and on the last with ArrowUp", () => {
    const down = openWith("ArrowDown")
    expect(down.getByRole("menuitem", { name: "Payments" })).toHaveFocus()
    down.unmount()

    const up = openWith("ArrowUp")
    expect(up.getByRole("menuitem", { name: "Delete" })).toHaveFocus()
  })

  test("Should move between the items with the arrows, wrapping around, and with Home and End", () => {
    const { getByRole } = openWith("Enter")
    const payments = getByRole("menuitem", { name: "Payments" })
    const itemsItem = getByRole("menuitem", { name: "Items" })
    const deleteItem = getByRole("menuitem", { name: "Delete" })

    fireEvent.keyDown(payments, { key: "ArrowDown" })
    expect(itemsItem).toHaveFocus()
    fireEvent.keyDown(itemsItem, { key: "ArrowDown" })
    expect(deleteItem).toHaveFocus()
    fireEvent.keyDown(deleteItem, { key: "ArrowDown" })
    expect(payments).toHaveFocus()
    fireEvent.keyDown(payments, { key: "ArrowUp" })
    expect(deleteItem).toHaveFocus()
    fireEvent.keyDown(deleteItem, { key: "Home" })
    expect(payments).toHaveFocus()
    fireEvent.keyDown(payments, { key: "End" })
    expect(deleteItem).toHaveFocus()
  })

  test("Should skip disabled items", () => {
    const { getByRole } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={
          <>
            <DropdownItem onClick={() => {}} label="Edit" />
            <DropdownItem onClick={() => {}} label="Archive" disabled />
            <DropdownItem onClick={() => {}} label="Delete" />
          </>
        }
      />,
    )
    fireEvent.click(getByRole("button", { name: "open dropdown" }))
    const edit = getByRole("menuitem", { name: "Edit" })
    expect(edit).toHaveFocus()
    fireEvent.keyDown(edit, { key: "ArrowDown" })
    expect(getByRole("menuitem", { name: "Delete" })).toHaveFocus()
  })

  test("Should leave arrow keys on other elements of the menu alone", () => {
    const { getByRole } = render(
      <Dropdown
        dropdownLabel="open dropdown"
        dropdownItems={
          <>
            <DropdownItem onClick={() => {}} label="Edit" />
            <button type="button">Handle</button>
          </>
        }
      />,
    )
    fireEvent.click(getByRole("button", { name: "open dropdown" }))
    const handle = getByRole("button", { name: "Handle" })
    handle.focus()
    fireEvent.keyDown(handle, { key: "ArrowDown" })
    expect(handle).toHaveFocus()
  })

  test("Should send the focus back to the trigger when an item closes the menu", () => {
    const { getByRole, queryByRole, trigger } = openWith("Enter")
    fireEvent.click(getByRole("menuitem", { name: "Items" }))
    expect(queryByRole("menu")).toBeNull()
    expect(trigger).toHaveFocus()
  })

  test("Should not be a menu when it holds no items", () => {
    const { getByRole, queryByRole, getByText } = render(
      <Dropdown
        dropdownLabel="Latest updates"
        dropdownItems={
          <div>
            <a href="https://example.com">See all</a>
            <p>Nothing new</p>
          </div>
        }
      />,
    )
    const trigger = getByRole("button", { name: "Latest updates" })
    trigger.focus()
    fireEvent.click(trigger)
    expect(getByText("Nothing new")).toBeInTheDocument()
    expect(queryByRole("menu")).toBeNull()
    expect(trigger).toHaveFocus()
  })
})
