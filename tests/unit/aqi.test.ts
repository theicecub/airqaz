import { it, expect } from "vitest"
import { air } from "@/lib/aqi"
it.each([
  [0, 0],
  [9, 50],
  [9.099, 50],
  [9.1, 51],
  [35.4, 100],
  [35.49, 100],
  [35.5, 101],
  [55.4, 150],
  [55.5, 151],
  [125.4, 200],
  [125.5, 201],
  [225.4, 300],
  [225.5, 301],
  [325.4, 500],
  [650, 500],
  [20, 71],
])("maps %d to AQI %d", (value, expected) => expect(air(value).aqi).toBe(expected))
it("truncates before assigning categories", () => expect(air(55.499).category).toBe("sensitive"))
it.each([-1, Infinity, NaN])("rejects %d", (value) => expect(() => air(value)).toThrow())
