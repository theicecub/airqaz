import { describe, it, expect } from "vitest"
import { MockProvider } from "@/lib/data/mock"
import { endpoints, forecast, gridValue } from "@/lib/contracts"
import { HOUR } from "@/lib/format"
const time = Date.parse("2026-01-10T14:00:00Z")
const db = new MockProvider(() => time)
describe("cities", () => {
  it("has three independent networks with globally unique station ids", async () => {
    const cities = endpoints.cities.parse(await db.cities())
    expect(cities.map((c) => c.slug)).toEqual(["astana", "almaty", "karaganda"])
    const ids = new Set<number>()
    for (const city of cities) {
      const rows = endpoints.stations.parse(await db.stations(city.slug))
      expect(rows).toHaveLength(9)
      const grid = gridValue.array().parse(await db.grid(city.slug, 24))
      expect(grid.map((p) => p.station_id)).toEqual(rows.map((r) => r.id))
      for (const row of rows) {
        expect(row.city_id).toBe(city.id)
        ids.add(row.id)
        expect(row.latest?.station_id).toBe(row.id)
        const f = forecast.parse(await db.forecast(row.id))
        expect(f?.hours[0].p50).toBe(row.latest?.pm25)
        expect(f?.hours[24].p50).toBe(grid.find((p) => p.station_id === row.id)?.p50)
      }
      const history = await db.history(
        rows[0].id,
        new Date(time - 336 * HOUR).toISOString(),
        new Date(time).toISOString(),
      )
      expect(history).toHaveLength(336)
      expect(history.every((r) => r.station_id === rows[0].id)).toBe(true)
    }
    expect(ids.size).toBe(27)
    expect(await db.grid("unknown", 24)).toEqual([])
  })
})
