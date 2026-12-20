import { expect, it } from "vitest"
import { countryBounds, restrictCenter } from "@/lib/kazakhstan"
import { heatExtent, heatOpacity, northing } from "@/lib/map-geometry"
import { demoCities, sites } from "@/lib/data/demo-sites"
it("allows all 27 sites, their city centers and points across Kazakhstan", () => {
  for (const { lat, lon } of [
    ...demoCities,
    ...sites.map((s) => s.station),
    { lat: 43.65, lon: 51.16 },
    { lat: 45.62, lon: 63.31 },
    { lat: 49.95, lon: 82.61 },
  ]) {
    expect(restrictCenter(lon, lat)).toEqual([lon, lat])
  }
})
it.each([
  [74.61, 42.87],
  [69.24, 41.3],
  [73.37, 54.99],
  [47, 55],
  [86, 41],
  [25, 72],
  [150, -54],
])("stops a camera moving outside Kazakhstan at %d, %d", (x, y) => {
  const [west, south, east, north] = countryBounds
  const [lon, lat] = restrictCenter(x, y)
  expect([lon, lat]).not.toEqual([x, y])
  expect(lon).toBeGreaterThanOrEqual(west - 0.00001)
  expect(lon).toBeLessThanOrEqual(east + 0.00001)
  expect(lat).toBeGreaterThanOrEqual(south - 0.00001)
  expect(lat).toBeLessThanOrEqual(north + 0.00001)
  const again = restrictCenter(lon, lat)
  expect(again[0]).toBeCloseTo(lon, 9)
  expect(again[1]).toBeCloseTo(lat, 9)
})
it("creates a circular field in Web Mercator, including for a lone sensor", () => {
  expect(heatExtent([])).toBeNull()
  for (const c of demoCities) {
    const samples = sites
      .filter((s) => s.city.id === c.id)
      .map((s) => ({ ...s.station, value: 10 }))
    for (const group of [samples, samples.slice(0, 1)]) {
      const { coordinates, cx, cy, radius } = heatExtent(group)!
      const [[left, top], , [right, bottom]] = coordinates
      expect(right - left).toBeCloseTo(northing(top) - northing(bottom), 10)
      for (const p of group)
        expect(heatOpacity((p.lon - cx) / radius, (northing(p.lat) - cy) / radius)).toBeCloseTo(
          1,
          9,
        )
    }
  }
  expect(heatOpacity(0.8, 0.8)).toBe(0)
  expect(heatOpacity(0.9, 0)).toBeCloseTo(0.5)
  expect(heatOpacity(0.54, 0.72)).toBeCloseTo(heatOpacity(0, -0.9))
})
