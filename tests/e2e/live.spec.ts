import { expect, test } from "@playwright/test"
import { envelope, endpoints } from "../../lib/contracts"
test.skip((process.env.DATA_PROVIDER ?? "live") !== "live", "Requires a live build")
test.setTimeout(120000)
test("live city directory and public feeds", async ({ request, isMobile }) => {
  if (isMobile) {
    const res = await request.get("/api/cities")
    const cities = envelope(endpoints.cities).parse(await res.json())
    expect(cities.demo).toBe(false)
    expect(cities.data.map((c) => c.slug)).toEqual(["astana", "almaty", "karaganda"])
    return
  }
  for (const slug of ["astana", "almaty", "karaganda"]) {
    const stations = envelope(endpoints.stations).parse(
      await (await request.get("/api/stations?city=" + slug)).json(),
    )
    expect(stations.demo).toBe(false)
    const active = stations.data.filter((s) => s.latest)
    expect(active.length).toBeGreaterThan(0)
    expect(active.every((s) => s.latest?.quality_flag !== "synthetic" && s.aqi !== null)).toBe(true)
    const id = active[0].id
    const forecast = envelope(endpoints.forecast).parse(
      await (await request.get("/api/forecast?station=" + id)).json(),
    )
    expect(forecast.data?.model_version).toBe("cams-global")
    const grid = envelope(endpoints["forecast/grid"]).parse(
      await (await request.get(`/api/forecast/grid?city=${slug}&h=24`)).json(),
    )
    expect(grid.data).toHaveLength(stations.data.length)
    const activePoint = grid.data.find((s) => s.station_id === id)
    expect(activePoint?.target_ts).toBe(forecast.data?.hours[24].target_ts)
  }
})
test("landing, sources and method have no demo messaging", async ({ page }) => {
  for (const [url, found] of [
    ["/kk", ".score"],
    ["/ru/about", "#sources a"],
    ["/en/methodology", "tbody tr"],
  ]) {
    await page.goto(url)
    await expect(page.locator(found).first()).toBeVisible({ timeout: 35000 })
    await expect(page.locator(".banner")).toHaveCount(0)
    await expect(page.locator("body")).not.toContainText(/демо|demo data|simulated/i)
  }
})
test("all three city views keep station pins clear of controls and retain the city at minimum zoom", async ({
  page,
}) => {
  await page.goto("/ru/forecast")
  for (const city of ["astana", "almaty", "karaganda"]) {
    await page.locator(".map-controls select").selectOption(city)
    await expect(page.locator(".pin").first()).toBeVisible({ timeout: 35000 })
    const heat = page.getByRole("button", { name: "Тепловая карта", exact: true })
    if ((await heat.getAttribute("aria-pressed")) !== "true") await heat.click()
    await expect(page.locator(".strip span")).toHaveCount(49, { timeout: 35000 })
    await expect(page.locator(".band-key")).toHaveCount(0)
    const canvas = page.locator(".maplibregl-canvas")
    await canvas.focus()
    await canvas.press("Shift+-")
    await canvas.press("ArrowDown")
    await expect(page.locator(".maplibregl-ctrl-zoom-out")).toBeDisabled()
    await expect
      .poll(() =>
        page.evaluate(() => {
          const top = document.querySelector(".map-controls")!.getBoundingClientRect().bottom
          const bottom = document.querySelector(".timeline")!.getBoundingClientRect().top
          const map = document.querySelector(".basemap")!.getBoundingClientRect()
          const pins = Array.from(document.querySelectorAll(".pin"))
          return (
            !!pins.length &&
            pins.every((el) => {
              const b = el.getBoundingClientRect()
              return (
                b.left >= map.left && b.right <= map.right && b.top >= top && b.bottom <= bottom
              )
            })
          )
        }),
      )
      .toBe(true)
  }
  await page.getByRole("slider").press("End")
  await expect(page.locator(".timeline")).toContainText("CAMS")
  await expect(page.locator(".pin").first()).toBeVisible()
})
test("hourly history uses six distinct keys and readable numeric measurements", async ({
  page,
}) => {
  await page.goto("/ru/history?city=karaganda")
  await expect(page.locator(".heat-scroll button").first()).toBeVisible({ timeout: 35000 })
  await expect(page.locator(".heat-scroll button").first()).toHaveText(/\d+,\d/)
  const colors = await page
    .locator(".heat-label span")
    .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).backgroundColor))
  expect(new Set(colors).size).toBe(6)
  await expect(page.locator(".banner")).toHaveCount(0)
})
