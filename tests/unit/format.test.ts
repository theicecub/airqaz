import { it, expect } from "vitest"
import { date, localDay, number } from "@/lib/format"
it("uses the IANA transition in Astana", () => {
  expect(date("en", "Asia/Almaty", "2024-02-29T17:30:00Z")).toBe("23:30")
  expect(date("en", "Asia/Almaty", "2024-02-29T18:30:00Z")).toBe("23:30")
  expect(localDay("Asia/Almaty", "2024-02-29T19:00:00Z")).toBe("2024-03-01")
})
it("uses locale decimal separators", () => {
  expect(number("ru", 21.5, 1)).toBe("21,5")
  expect(number("en", 21.5, 1)).toBe("21.5")
})
