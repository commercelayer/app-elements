import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useState } from "react"
import { Modal } from "#ui/composite/Modal"
import { Overlay } from "#ui/internals/Overlay"
import { InputSelect } from "./InputSelect"

describe("InputSelect", () => {
  test("should render", () => {
    const { container, getByText } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[]}
        placeholder="Please select an option"
      />,
    )
    expect(container).toBeVisible()
    expect(getByText("Please select an option")).toBeVisible()
  })

  test("should render default value", () => {
    const { container, queryByText } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[
          {
            value: "paris",
            label: "Paris",
          },
          {
            value: "london",
            label: "London",
          },
        ]}
        defaultValue={{
          value: "paris",
          label: "Paris",
        }}
      />,
    )
    expect(container).toBeVisible()
    expect(queryByText("Paris")).toBeVisible()
    expect(queryByText("London")).toBeNull()
  })

  test("should select a value", async () => {
    const mockedOnSelect = vi.fn()
    const { container, queryByText, getByText } = render(
      <InputSelect
        onSelect={mockedOnSelect}
        initialValues={[
          {
            value: "paris",
            label: "Paris",
          },
          {
            value: "london",
            label: "London",
          },
        ]}
        placeholder="Please select an option"
      />,
    )
    expect(container).toBeVisible()
    expect(queryByText("Please select an option")).toBeVisible()
    expect(queryByText("London")).toBeNull()

    // open select dropdown
    fireEvent.keyDown(getByText("Please select an option"), {
      key: "ArrowDown",
    })
    await waitFor(() => queryByText("London"))
    expect(queryByText("Paris")).toBeVisible()
    expect(queryByText("London")).toBeVisible()
    fireEvent.click(getByText("London"))
    expect(mockedOnSelect).toHaveBeenCalledTimes(1)

    expect(queryByText("Please select an option")).toBeNull()
    expect(queryByText("Paris")).toBeNull()
    expect(queryByText("London")).toBeVisible()
  })

  test("should not select the value when the option is disabled", async () => {
    const mockedOnSelect = vi.fn()
    const { container, queryByText, getByText } = render(
      <InputSelect
        onSelect={mockedOnSelect}
        initialValues={[
          {
            value: "paris",
            label: "Paris",
          },
          {
            value: "london",
            label: "London",
            isDisabled: true,
          },
        ]}
        placeholder="Please select an option"
      />,
    )
    expect(container).toBeVisible()
    expect(queryByText("Please select an option")).toBeVisible()
    expect(queryByText("London")).toBeNull()

    // open select dropdown
    fireEvent.keyDown(getByText("Please select an option"), {
      key: "ArrowDown",
    })
    await waitFor(() => queryByText("London"))
    expect(queryByText("Paris")).toBeVisible()
    expect(queryByText("London")).toBeVisible()
    fireEvent.click(getByText("London"))
    expect(mockedOnSelect).not.toHaveBeenCalledTimes(1)

    expect(queryByText("Please select an option")).toBeVisible()
    expect(queryByText("Paris")).toBeVisible()
    expect(queryByText("London")).toBeVisible()
  })

  test("renders the chevron on an async select", async () => {
    const { container } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[]}
        loadAsyncValues={async () => []}
      />,
    )
    await waitFor(() => {
      expect(
        container.querySelector('[class*="indicatorContainer"] svg'),
      ).toBeInTheDocument()
    })
  })

  // for a field that is a text entry first and a picker second, e.g. an email that
  // may not exist yet
  test("hides the chevron when asked", async () => {
    const { container } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[]}
        loadAsyncValues={async () => []}
        hideDropdownIndicator
      />,
    )
    await waitFor(() => {
      expect(container.querySelector("input")).toBeInTheDocument()
    })
    expect(
      container.querySelector('[class*="indicatorContainer"] svg'),
    ).not.toBeInTheDocument()
  })

  test("Should hide the chevron of a select with its options in hand", () => {
    const { container } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[{ value: "a", label: "A" }]}
        isClearable
        defaultValue={{ value: "a", label: "A" }}
        hideDropdownIndicator
      />,
    )
    // the clear button is the only indicator left
    expect(
      container.querySelectorAll('[class*="indicatorContainer"]'),
    ).toHaveLength(1)
  })

  test("names the input with its aria-label", () => {
    render(
      <InputSelect
        aria-label="Resource type"
        onSelect={() => {}}
        initialValues={[{ value: "a", label: "A" }]}
      />,
    )
    expect(
      screen.getByRole("combobox", { name: "Resource type" }),
    ).toBeInTheDocument()
  })

  test("keeps the clear button out of the tab order", () => {
    const { container } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[{ value: "a", label: "A" }]}
        isClearable
        defaultValue={{ value: "a", label: "A" }}
      />,
    )
    // react-select hides its indicators from assistive technologies
    expect(
      container.querySelector('[class*="indicatorContainer"] button'),
    ).toHaveAttribute("tabindex", "-1")
  })

  test("empties a controlled select given a null value", () => {
    const { rerender } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={[{ value: "a", label: "A" }]}
        value={{ value: "a", label: "A" }}
      />,
    )
    expect(screen.getByText("A")).toBeInTheDocument()

    rerender(
      <InputSelect
        onSelect={() => {}}
        initialValues={[{ value: "a", label: "A" }]}
        value={null}
      />,
    )
    expect(screen.queryByText("A")).not.toBeInTheDocument()
  })

  describe("with infinite scroll", () => {
    // jsdom gives every element a zero height, which the library reads as "the
    // menu is already scrolled to its bottom" — so simply opening the menu is
    // what asks for the next page here
    const openMenu = (getByText: (text: string) => HTMLElement): void => {
      fireEvent.keyDown(getByText("Please select an option"), {
        key: "ArrowDown",
      })
    }

    test("loads the following pages as the menu is scrolled", async () => {
      const loadAsyncValues = vi.fn(async (_hint: string, { page }) => ({
        options: [{ value: `page-${page}`, label: `Page ${page}` }],
        hasMore: page < 2,
      }))

      const { getByText, queryByText } = render(
        <InputSelect
          onSelect={() => {}}
          initialValues={[]}
          placeholder="Please select an option"
          infiniteScroll
          loadAsyncValues={loadAsyncValues}
          debounceMs={0}
        />,
      )

      openMenu(getByText)

      await waitFor(() => {
        expect(queryByText("Page 2")).toBeVisible()
      })
      expect(queryByText("Page 1")).toBeVisible()
      expect(loadAsyncValues.mock.calls.map(([, meta]) => meta.page)).toEqual([
        1, 2,
      ])
    })

    // `initialValues` is whatever the caller composed — the labels the closed
    // control needs — and never a claim about which page they are, so taking them
    // for the first page could skip it for good
    test("still starts from the first page when given initial values", async () => {
      const loadAsyncValues = vi.fn(async (_hint: string, { page }) => ({
        options: [{ value: `page-${page}`, label: `Page ${page}` }],
        hasMore: false,
      }))

      const { getByText, queryByText } = render(
        <InputSelect
          onSelect={() => {}}
          initialValues={[{ value: "chosen", label: "Chosen" }]}
          placeholder="Please select an option"
          infiniteScroll
          loadAsyncValues={loadAsyncValues}
          debounceMs={0}
        />,
      )

      openMenu(getByText)

      await waitFor(() => {
        expect(queryByText("Page 1")).toBeVisible()
      })
      expect(loadAsyncValues.mock.calls.map(([, meta]) => meta.page)).toEqual([
        1,
      ])
    })

    // the selected option is fetched on its own so its label resolves, and shows
    // up again once its own page is reached
    test("does not repeat an option already in the menu", async () => {
      const loadAsyncValues = vi.fn(async (_hint: string, { page }) => ({
        options: [{ value: "paris", label: "Paris" }],
        hasMore: page < 2,
      }))

      const { getByText, queryAllByText } = render(
        <InputSelect
          onSelect={() => {}}
          initialValues={[]}
          placeholder="Please select an option"
          infiniteScroll
          loadAsyncValues={loadAsyncValues}
          debounceMs={0}
        />,
      )

      openMenu(getByText)

      await waitFor(() => {
        expect(loadAsyncValues).toHaveBeenCalledTimes(2)
      })
      expect(queryAllByText("Paris")).toHaveLength(1)
    })
  })

  describe("inside a dialog", () => {
    const options = [{ value: "paris", label: "Paris" }]

    const findOption = async (): Promise<HTMLElement> =>
      await waitFor(() => {
        const found = [...document.querySelectorAll<HTMLElement>("*")].find(
          (element) =>
            element.children.length === 0 && element.textContent === "Paris",
        )
        if (found == null) throw new Error("menu not rendered yet")
        return found
      })

    const getDialog = (testId: string): HTMLDialogElement => {
      const dialog = screen.getByTestId(testId).closest("dialog")
      if (dialog == null) throw new Error("not inside a dialog")
      return dialog
    }

    test("should portal the menu into a Modal with no target passed", async () => {
      render(
        <Modal show onClose={() => {}}>
          <Modal.Body>
            <InputSelect
              onSelect={() => {}}
              initialValues={options}
              menuIsOpen
            />
          </Modal.Body>
        </Modal>,
      )

      const option = await findOption()
      // out of the scrolling body, which would clip it
      expect(screen.getByTestId("modal")).not.toContainElement(option)
      expect(getDialog("modal")).toContainElement(option)
    })

    test("should portal the menu into an overlay with no target passed", async () => {
      render(
        <Overlay drawer onBackdropClick={() => {}}>
          <InputSelect onSelect={() => {}} initialValues={options} menuIsOpen />
        </Overlay>,
      )

      const option = await findOption()
      expect(screen.getByTestId("overlay")).not.toContainElement(option)
      expect(getDialog("overlay")).toContainElement(option)
    })

    test("should portal into the dialog a menu targeted outside of it", async () => {
      const outside = document.createElement("div")
      document.body.appendChild(outside)

      render(
        <Modal show onClose={() => {}}>
          <Modal.Body>
            <InputSelect
              onSelect={() => {}}
              initialValues={options}
              menuIsOpen
              menuPortalTarget={outside}
            />
          </Modal.Body>
        </Modal>,
      )

      const option = await findOption()
      // behind the dialog and inert there
      expect(outside).not.toContainElement(option)
      expect(getDialog("modal")).toContainElement(option)

      outside.remove()
    })

    test("should keep a target inside the dialog", async () => {
      const Inner = (): React.JSX.Element => {
        const [target, setTarget] = useState<HTMLDivElement | null>(null)
        return (
          <>
            <div ref={setTarget} data-testid="target" />
            <InputSelect
              onSelect={() => {}}
              initialValues={options}
              menuIsOpen
              menuPortalTarget={target}
            />
          </>
        )
      }

      render(
        <Modal show onClose={() => {}}>
          <Modal.Body>
            <Inner />
          </Modal.Body>
        </Modal>,
      )

      await waitFor(async () => {
        expect(screen.getByTestId("target")).toContainElement(
          await findOption(),
        )
      })
    })

    test("should portal the menu into the topmost dialog", async () => {
      render(
        <Overlay drawer onBackdropClick={() => {}}>
          <Modal show onClose={() => {}}>
            <Modal.Body>
              <InputSelect
                onSelect={() => {}}
                initialValues={options}
                menuIsOpen
              />
            </Modal.Body>
          </Modal>
        </Overlay>,
      )

      const option = await findOption()
      expect(screen.getByTestId("modal")).not.toContainElement(option)
      expect(getDialog("modal")).toContainElement(option)
    })
  })

  describe("Escape inside a dialog", () => {
    const options = [{ value: "paris", label: "Paris" }]

    const pressEscape = (): void => {
      fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" })
    }

    test("should close a dismissible Modal when the menu is closed", () => {
      const onClose = vi.fn()
      render(
        <Modal show dismissible onClose={onClose}>
          <Modal.Body>
            <InputSelect onSelect={() => {}} initialValues={options} />
          </Modal.Body>
        </Modal>,
      )

      pressEscape()

      expect(onClose).toHaveBeenCalledTimes(1)
    })

    test("should close only the menu when it is open, and the Modal on the next Escape", () => {
      const onClose = vi.fn()
      render(
        <Modal show dismissible onClose={onClose}>
          <Modal.Body>
            <InputSelect onSelect={() => {}} initialValues={options} />
          </Modal.Body>
        </Modal>,
      )
      const combobox = screen.getByRole("combobox")
      fireEvent.keyDown(combobox, { key: "ArrowDown" })
      expect(combobox).toHaveAttribute("aria-expanded", "true")

      pressEscape()
      expect(combobox).toHaveAttribute("aria-expanded", "false")
      expect(onClose).not.toHaveBeenCalled()

      pressEscape()
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    test("should leave a non-dismissible Modal open", () => {
      const onClose = vi.fn()
      render(
        <Modal show onClose={onClose}>
          <Modal.Body>
            <InputSelect onSelect={() => {}} initialValues={options} />
          </Modal.Body>
        </Modal>,
      )

      pressEscape()

      expect(onClose).not.toHaveBeenCalled()
    })

    test("should close a drawer when the menu is closed", () => {
      const onBackdropClick = vi.fn()
      render(
        <Overlay drawer onBackdropClick={onBackdropClick}>
          <InputSelect onSelect={() => {}} initialValues={options} />
        </Overlay>,
      )

      pressEscape()

      expect(onBackdropClick).toHaveBeenCalledTimes(1)
    })

    test("should close only the Modal on top of a drawer", () => {
      const onClose = vi.fn()
      const onBackdropClick = vi.fn()
      render(
        <Overlay drawer onBackdropClick={onBackdropClick}>
          <Modal show dismissible onClose={onClose}>
            <Modal.Body>
              <InputSelect onSelect={() => {}} initialValues={options} />
            </Modal.Body>
          </Modal>
        </Overlay>,
      )

      pressEscape()

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(onBackdropClick).not.toHaveBeenCalled()
    })
  })

  describe("accessibility", () => {
    test("should be named by its label and get a different id for each field with the same name", () => {
      render(
        <>
          <InputSelect
            name="market"
            label="Filter by market"
            onSelect={() => {}}
            initialValues={[]}
          />
          <InputSelect
            name="market"
            label="Order market"
            onSelect={() => {}}
            initialValues={[]}
          />
        </>,
      )
      const filter = screen.getByRole("combobox", { name: "Filter by market" })
      const order = screen.getByRole("combobox", { name: "Order market" })
      expect(filter.id).not.toBe(order.id)
    })

    test("should be invalid with its danger feedback as error message", () => {
      render(
        <InputSelect
          name="market"
          label="Market"
          feedback={{ variant: "danger", message: "Pick a market" }}
          onSelect={() => {}}
          initialValues={[]}
        />,
      )
      const field = screen.getByRole("combobox", { name: "Market" })
      expect(field).toHaveAttribute("aria-invalid", "true")
      expect(field).toHaveAccessibleErrorMessage("Pick a market")
    })

    test("should not be invalid on a warning feedback", () => {
      render(
        <InputSelect
          name="market"
          label="Market"
          feedback={{ variant: "warning", message: "Check the market" }}
          onSelect={() => {}}
          initialValues={[]}
        />,
      )
      const field = screen.getByRole("combobox", { name: "Market" })
      expect(field).not.toHaveAttribute("aria-invalid")
      expect(field).not.toHaveAttribute("aria-errormessage")
    })
  })
})

describe("InputSelect icon", () => {
  const options = [
    { value: "orders", label: "Orders" },
    { value: "skus", label: "SKUs" },
  ]

  test("shows no leading icon by default", () => {
    const { container } = render(
      <InputSelect onSelect={() => {}} initialValues={options} />,
    )

    // the default chevron is a hand-drawn svg inside a button
    expect(container.querySelectorAll("svg")).toHaveLength(1)
    expect(container.querySelector("button svg")).not.toBeNull()
  })

  test("shows the leading icon next to the standard chevron", () => {
    const { container } = render(
      <InputSelect
        onSelect={() => {}}
        initialValues={options}
        icon="magnifyingGlass"
      />,
    )

    expect(container.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(
      1,
    )
    expect(container.querySelector("button svg")).not.toBeNull()
  })
})
