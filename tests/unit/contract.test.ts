import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { batch } from "@/lib/contracts"
it("validates the complete documented ML fixture", () => {
  const text = readFileSync("ml/README.md", "utf8")
  const json = text.split("```json")[1].split("```")[0]
  const fixture = batch.parse(JSON.parse(json))
  expect(fixture.forecasts[0].hours).toHaveLength(49)
  expect(fixture.model_metrics[0].horizon_h).toBe(24)
})
