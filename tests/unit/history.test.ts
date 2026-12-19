import { it, expect } from "vitest"
import { csv, daily, interval } from "@/lib/history"
import { MockProvider } from "@/lib/data/mock"
import { HOUR } from "@/lib/format"
it("preserves both observations when a local hour repeats", async () => {
  const zone = "Asia/Almaty",
    bounds = interval("2024-02-29", "2024-02-29", zone)
  expect(Date.parse(bounds.to) + 1 - Date.parse(bounds.from)).toBe(25 * HOUR)
  const rows = await new MockProvider(() => Date.parse(bounds.to)).history(
    1,
    bounds.from,
    bounds.to,
  )
  expect(daily(rows, zone)[0].cells).toHaveLength(24)
  expect(rows).toHaveLength(25)
  expect(csv(rows, zone).trim().split("\r\n")).toHaveLength(26)
})
