import { describe, it, expect } from "vitest"
import { MockProvider } from "@/lib/data/mock"
import { batch, endpoints, inputs } from "@/lib/contracts"
import { HOUR } from "@/lib/format"
const time = Date.parse("2026-01-17T02:00:00Z"),
  db = new MockProvider(() => time)
describe("demo provider", () => {
  it("has deterministic stations and a contiguous forecast", async () => {
    const rows = endpoints.stations.parse(await db.stations("astana"))
    expect(rows).toHaveLength(9)
    const f = await db.forecast(1)
    expect(batch.safeParse({ forecasts: [f], model_metrics: [] }).success).toBe(true)
    expect(f).toEqual(await db.forecast(1))
    expect(f?.hours[0].p50).toBe(rows[0].latest?.pm25)
    expect(f?.hours[24].p50).toBe((await db.grid("astana", 24))[0].p50)
  })
  it("rejects inverted bands, gaps and wrong timestamps", async () => {
    const f = (await db.forecast(1))!
    f.hours[0].p10 = 500
    expect(endpoints.forecast.safeParse(f).success).toBe(false)
    f.hours[0].p10 = 0
    f.hours[3].target_ts = f.hours[1].target_ts
    expect(endpoints.forecast.safeParse(f).success).toBe(false)
    f.hours.shift()
    expect(endpoints.forecast.safeParse(f).success).toBe(false)
  })
  it("provides only the most recent 336 UTC hours", async () => {
    expect(
      await db.history(1, new Date(time - 400 * HOUR).toISOString(), new Date(time).toISOString()),
    ).toHaveLength(336)
    expect(await db.forecast(18)).toBeNull()
    expect(inputs["forecast/grid"].safeParse({ city: "astana", h: 49 }).success).toBe(false)
  })
})
