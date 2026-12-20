import { test, expect } from "@playwright/test"
import { endpoints, envelope, failure } from "../../lib/contracts"
test.skip(process.env.DATA_PROVIDER !== "mock", "Deterministic scenarios require a mock build")
test("API contract and invalid params", async ({ request }) => {
  const urls = {
    cities: "",
    stations: "?city=astana",
    forecast: "?station=1",
    "forecast/grid": "?city=astana&h=6",
    metrics: "",
    history: "?station=1&from=2024-02-01T00:00:00Z&to=2024-02-02T00:00:00Z",
  }
  for (const name of Object.keys(urls) as (keyof typeof urls)[]) {
    const r = await request.get("/api/" + name + urls[name])
    expect(r.status()).toBe(200)
    expect(envelope(endpoints[name]).parse(await r.json()).demo).toBe(true)
  }
  const r = await request.get("/api/forecast/grid?city=astana&h=49")
  expect(r.status()).toBe(400)
  expect(failure.parse(await r.json()).error).toBe("invalid_query")
  expect((await request.get("/dev/glyphs")).status()).toBe(404)
  expect((await request.get("/kk/og")).headers()["content-type"]).toContain("image/png")
})
