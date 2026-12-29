import { BG_COLORS, getInitialsColor, getWhiteContrastRatio } from "./colors"

describe("getWhiteContrastRatio", () => {
  test("Should be 1 against white itself", () => {
    expect(getWhiteContrastRatio("#FFFFFF")).toBeCloseTo(1, 2)
  })

  test("Should be 21 against black", () => {
    expect(getWhiteContrastRatio("#000000")).toBeCloseTo(21, 2)
  })

  test("Should rate a pastel as unreadable", () => {
    // one of the yellows the palette used to hold
    expect(getWhiteContrastRatio("#FFF280")).toBeLessThan(1.5)
  })
})

describe("BG_COLORS", () => {
  test("Should hold no duplicates", () => {
    expect(new Set(BG_COLORS).size).toBe(BG_COLORS.length)
  })

  // three pastels are in the palette by choice and get dark initials; this pins
  // the majority, so a batch of new low-contrast colours does not slip in unnoticed
  test("Should keep most backgrounds able to carry white initials", () => {
    const readable = BG_COLORS.filter(
      (color) => getWhiteContrastRatio(color) >= 4.5,
    )
    expect(readable.length).toBeGreaterThanOrEqual(BG_COLORS.length - 3)
  })
})

describe("getInitialsColor", () => {
  test("Should give dark initials to the pastels that cannot carry white", () => {
    expect(getInitialsColor("#FFCC80")).toBe("#282929")
    expect(getInitialsColor("#9CB1FF")).toBe("#282929")
    expect(getInitialsColor("#BBBEBE")).toBe("#282929")
  })

  test("Should keep white initials where white clears 4.5:1", () => {
    const white = BG_COLORS.filter(
      (color) => getInitialsColor(color) === "white",
    )
    expect(white.length).toBe(BG_COLORS.length - 3)
    white.forEach((color) => {
      expect(getWhiteContrastRatio(color)).toBeGreaterThanOrEqual(4.5)
    })
  })
})
