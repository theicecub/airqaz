import { expect, it } from "vitest"
import { bestHour, interpolate } from "@/lib/forecast"
import { MockProvider } from "@/lib/data/mock"
import { HOUR } from "@/lib/format"
it("honors the station values and weights nearby stations more", () => {
  const samples = [
    { lat: 51, lon: 0, value: 10 },
    { lat: 51, lon: 2, value: 40 },
  ]
  expect(interpolate(samples, 51, 0)).toBe(10)
  expect(interpolate(samples, 51, 1)).toBeCloseTo(25)
  expect(interpolate(samples, 51, 0.5)).toBeLessThan(25)
})
it("limits ventilation to the next day", async () => {
  const f = (await new MockProvider(() => 0).forecast(1))!
  f.hours[0].p50 = 0
  f.hours[25].p50 = 0
  f.hours[24].p50 = 1
  expect(bestHour(f.hours, HOUR / 2)?.horizon_h).toBe(24)
})
