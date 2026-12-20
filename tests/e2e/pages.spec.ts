import { test, expect } from "@playwright/test"
test.skip(process.env.DATA_PROVIDER !== "mock", "Deterministic scenarios require a mock build")
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error
  })
})
test.afterEach(async ({ page }) => {
  if (!page.url().includes("/api/")) {
    await expect(page.locator(".banner")).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true)
  }
})
test("landing defaults to Kazakh, supports languages and remembers theme", async ({ page }) => {
  const scripts: string[] = []
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url())
  })
  await page.goto("/")
  await expect(page).toHaveURL(/\/kk$/)
  await expect(page.locator(".score")).toBeVisible()
  await expect(page.locator("link[hreflang]")).toHaveCount(3)
  expect(scripts.join(" ")).not.toMatch(/maplibre/i)
  await page.locator(".lang select").selectOption("ru")
  await expect(page).toHaveURL(/\/ru$/)
  await expect(page.locator(".score")).toBeVisible()
  await page.getByRole("button", { name: "Сменить тему" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  const mode = await page.locator("html").getAttribute("data-theme")
  await page.goto("/")
  await expect(page).toHaveURL(/\/ru$/)
  await expect(page.locator("html")).toHaveAttribute("data-theme", mode!)
  await page.locator("summary").first().click()
  await expect(page.locator("details[open]")).toHaveCount(1)
})
test("forecast deep link, slider, advice and heat layer", async ({ page, isMobile }) => {
  await page.goto("/en/forecast?station=2&h=12")
  await expect(page.getByLabel("Station", { exact: true })).toHaveValue("2")
  const slider = page.getByRole("slider")
  await slider.press("ArrowRight")
  await expect(page).toHaveURL(/station=2&h=24/)
  await expect(slider).toHaveAttribute("aria-valuetext", /24/)
  await page.getByRole("button", { name: "Heatmap", exact: true }).click()
  await expect(page.getByText("Estimated between stations")).toBeVisible()
  if (isMobile) await page.getByRole("button", { name: /Expand or collapse/ }).click()
  await page.getByRole("tab", { name: "Sports" }).click()
  await expect(page.getByRole("tabpanel")).toBeVisible()
  await expect(page.locator(".strip span")).toHaveCount(49)
  await expect(page.getByText("Best hour to ventilate")).toBeAttached()
})
test("history filters and downloads the visible period", async ({ page }) => {
  await page.goto("/en/history")
  await expect(page.locator("tbody tr")).toHaveCount(14)
  await page.getByLabel("Station", { exact: true }).selectOption("3")
  await page
    .getByLabel("From", { exact: true })
    .fill(await page.getByLabel("To", { exact: true }).inputValue())
  await expect(page.locator("tbody tr")).toHaveCount(1)
  const pending = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download CSV" }).click()
  expect((await pending).suggestedFilename()).toMatch(/^pm25-3-/)
})
test("methodology shows scale and no fabricated metrics", async ({ page }) => {
  await page.goto("/en/methodology")
  await expect(page.locator("tbody tr")).toHaveCount(6)
  await expect(page.getByText(/Metrics will appear/)).toBeVisible()
})
test("about includes privacy and licenses", async ({ page }) => {
  await page.goto("/en/about")
  await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible()
  await expect(page.getByRole("link", { name: /OpenStreetMap/ })).toBeVisible()
})
test("station selection and sharing preserve the forecast horizon", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/en/forecast?h=6")
  await expect(page.locator(".pin")).toHaveCount(9)
  await page.getByRole("button", { name: /Central Park ·/ }).press("Enter")
  await expect(page.getByLabel("Station", { exact: true })).toHaveValue("5")
  await page.getByRole("button", { name: "Copy forecast link" }).click()
  await expect(page.getByText("Link copied")).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /\/en\/forecast\?station=5&h=6$/,
  )
})
test("stale runs suppress ventilation advice", async ({ page }) => {
  await page.route("**/api/forecast?station=*", async (route) => {
    const response = await route.fetch()
    const body = await response.json()
    const issued = Date.now() - 8 * 3600000
    body.data.issued_at = new Date(issued).toISOString()
    body.data.hours.forEach((p: { target_ts: string; horizon_h: number }) => {
      p.target_ts = new Date(issued + p.horizon_h * 3600000).toISOString()
    })
    await route.fulfill({ json: body })
  })
  await page.goto("/en/forecast?h=6")
  await expect(page.getByText("Data over 6 hours old")).toBeVisible()
  await expect(page.getByText("Best hour to ventilate")).toHaveCount(0)
})
test("empty states and offline status", async ({ page, context }) => {
  await page.route("**/api/stations?*", (route) =>
    route.fulfill({ json: { demo: true, data: [] } }),
  )
  await page.goto("/en/history")
  await expect(page.getByText("No data for this station")).toBeVisible()
  await context.setOffline(true)
  await expect(page.getByText("You’re offline")).toBeVisible()
})
test("city selection follows the visitor between the overview, map and history", async ({
  page,
  isMobile,
}) => {
  await page.goto("/en")
  const city = page.getByRole("combobox", { name: "City", exact: true })
  await expect(city.locator("option")).toHaveCount(3)
  await city.selectOption("almaty")
  await expect(page.locator(".widget")).toContainText("Republic Square")
  await page.locator(".actions .primary").click()
  await expect(page).toHaveURL(/\/en\/forecast\?city=almaty/)
  const station = page.getByRole("combobox", { name: "Station", exact: true })
  await expect(station).toHaveValue("101")
  await expect(page.locator(".pin")).toHaveCount(9)
  await expect(page.locator('.maplibregl-marker[role="button"]')).toHaveCount(0)
  await page.getByRole("button", { name: "Heatmap", exact: true }).click()
  await page.getByRole("slider").press("End")
  await expect(page.locator(".pin")).toHaveCount(9)
  await city.selectOption("karaganda")
  await expect(station).toHaveValue("201")
  await expect(page.getByRole("button", { name: /Independence Square ·/ })).toBeVisible()
  await expect(page).toHaveURL(/city=karaganda&h=48/)
  await expect(page.getByText("Estimated between stations")).toBeVisible()
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click()
  await page.getByRole("link", { name: "History", exact: true }).click()
  await expect(page).toHaveURL(/\/en\/history\?city=karaganda/)
  await expect(city).toHaveValue("karaganda")
  await expect(station).toHaveValue("201")
  await expect(page.locator("tbody tr")).toHaveCount(14)
  await city.selectOption("almaty")
  await expect(station).toHaveValue("101")
  await expect(page.locator("tbody tr")).toHaveCount(14)
  await page.reload()
  await expect(city).toHaveValue("almaty")
})
