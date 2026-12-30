import { describe, expect, it, vi } from "vitest"
import { networks, tabigatBase } from "@/config/networks"
import { HOUR } from "@/lib/format"
import { parseStations, LiveProvider, parseCams } from "@/lib/data/live"
import { parseArchive } from "@/lib/data/archive"
import { endpoints, forecast } from "@/lib/contracts"
import { cityFrame, clampCity, heatExtent, northing } from "@/lib/map-geometry"
const now = Date.parse("2026-12-20T14:00:00Z")
const iso = (n = 0) => new Date(now + n * HOUR).toISOString()
const [astana, almaty, karaganda] = networks
describe("public monitoring feeds", () => {
  it("provides localized names for Astana stations", () => {
    const names = Object.fromEntries(
      astana.stations.map((station) => [
        station.id - tabigatBase,
        [station.name_kk, station.name_ru, station.name_en],
      ]),
    )
    expect(names).toEqual({
      14: ["Сарыарқа", "Сарыарка", "Saryarka"],
      9: ["Шығыс орталығы", "Восточный центр", "Eastern Center"],
      7: ["Сарайшық", "Сарайшык", "Sarayshyq"],
      8: ["Агроқалашық", "Агропосёлок", "Agrosettlement"],
      12: ["Өндіріс", "Производство", "Production"],
    })
  })
  it("converts only the PM2.5 field from mg/m³ and ignores unrelated sites, stale, absent and future values", () => {
    const post = (p: number | null, h = 0, id = 14) => ({
      geometry: { type: "Point", coordinates: [71.4147, 51.1579] },
      properties: { attr_48574: iso(h), attr_48575: id, attr_48577: p, attr_48585: 0.91 },
    })
    const stations = parseStations(
      astana,
      {
        type: "FeatureCollection",
        features: [
          post(0.017232),
          post(0.09, -2),
          post(null),
          post(0.123, 1),
          post(0.3, -7),
          post(0.23, 0, 9),
        ],
      },
      now,
    )
    expect(stations[0].latest?.pm25).toBe(17.232)
    expect(stations[0].latest?.ts).toBe(iso())
    expect(stations.slice(1).every((s) => s.latest === null && s.aqi === null)).toBe(true)
  })
  it("requires an AirGradient source, whitelisted location, matching coordinates and valid number, allowing zero", () => {
    const s = almaty.stations[0]
    const sensor = {
      locationId: s.id,
      latitude: s.lat,
      longitude: s.lon,
      dataSource: "AirGradient",
      measuredAt: iso(),
      pm25: 0,
    }
    const read = (row: unknown) => parseStations(almaty, { data: [row] }, now)[0].latest?.pm25
    expect(read(sensor)).toBe(0)
    for (const fields of [
      { pm25: null },
      { pm25: -2 },
      { pm25: "" },
      { dataSource: "other" },
      { latitude: 0 },
      { locationId: karaganda.stations[0].id },
      { measuredAt: iso(-7) },
    ])
      expect(read({ ...sensor, ...fields })).toBeUndefined()
  })
  it("does not replace failed observations or unknown locations with mock values", async () => {
    const read = vi.fn(async () => {
      throw Error("offline")
    })
    const api = new LiveProvider(() => now, read)
    await expect(api.stations("astana")).rejects.toThrow("offline")
    expect(await api.forecast(1)).toBeNull()
    expect(await api.grid("unknown", 3)).toEqual([])
    expect(await api.history(123, iso(-1), iso())).toEqual([])
    expect(read).toHaveBeenCalledTimes(1)
  })
  it("keeps the UTC hourly archive distinct from current readings and does not reverse AQI to PM", () => {
    const header =
      "datetime_utc,station_id,station_name,source,lat,lon,value_ugm3,raw_value,raw_unit,conversion_note"
    const row =
      '2026-12-20 14:00:00+00:00,kgmt_14,"Site, Astana",kgmt,51,71,17.2,0.0172,mg/m3,exact_mg_to_ug'
    expect(
      parseArchive(
        [
          header,
          row,
          row.replace("17.2,", "-8,"),
          row.replace("exact_mg_to_ug", "approximate_aqi_reverse"),
        ].join("\n"),
      ).get(1000014),
    ).toEqual([[now, 17.2]])
  })
  it("filters missing hours without filling and returns a sorted unique series", async () => {
    const api = new LiveProvider(
      () => now,
      async () => ({
        data: [
          { timebucket: iso(), value: 0 },
          { timebucket: iso(-1), value: null },
          { timebucket: iso(-2), value: 10 },
          { timebucket: iso(-2), value: 11 },
          { timebucket: iso(1), value: 23 },
        ],
      }),
    )
    const rows = await api.history(karaganda.stations[0].id, iso(-2), iso(2))
    expect(rows.map((r) => r.pm25)).toEqual([11, 0])
  })
  it("shares one validated CAMS batch and never makes up probabilistic intervals", async () => {
    const batch = karaganda.stations.map((s, i) => ({
      latitude: s.lat,
      longitude: s.lon,
      location_id: i,
      utc_offset_seconds: 0,
      hourly_units: { time: "unixtime", pm2_5: "μg/m³" },
      hourly: {
        time: Array.from({ length: 49 }, (_, j) => now / 1000 + 3600 * j),
        pm2_5: Array.from({ length: 49 }, (_, j) => i + j),
      },
    }))
    const read = vi.fn(async () => batch)
    const api = new LiveProvider(() => now, read)
    const [f, g] = await Promise.all([
      api.forecast(karaganda.stations[0].id),
      api.grid("karaganda", 48),
    ])
    expect(read).toHaveBeenCalledTimes(1)
    expect(endpoints.forecast.parse(f)?.hours[48]).toEqual({
      target_ts: iso(48),
      pm25: 48,
      horizon_h: 48,
    })
    expect(g[0].pm25).toBe(48)
    expect(forecast.safeParse(f).success).toBe(false)
    batch[0].hourly.time[3] += 1
    expect(() => parseCams(karaganda.stations, batch, now)).toThrow()
  })
})
it.each(networks)(
  "keeps the entire $city.slug layer between controls and bounds panning",
  ({ stations }) => {
    const area = heatExtent(stations.map((s) => ({ ...s, value: 1 })))!
    for (const box of [
      { width: 390, height: 480, top: 70, bottom: 173, side: 42 },
      { width: 940, height: 720, top: 78, bottom: 184, side: 48 },
    ]) {
      const f = cityFrame(area, box)
      const diameter = (2 * area.radius * 512 * 2 ** f.state.zoom) / 360
      expect(diameter).toBeLessThanOrEqual(
        Math.min(box.width - 2 * box.side, box.height - box.top - box.bottom) + 1e-6,
      )
      const home = clampCity(f, 0, 0, 0)
      expect(home.zoom).toBe(f.state.zoom)
      expect(home.lon).toBe(f.cx)
      expect(home.lat).toBeCloseTo(f.state.latitude, 8)
      for (const z of [f.state.zoom, 12, 16, 22]) {
        const pos = clampCity(f, 120, 32, z)
        expect(Math.hypot(pos.lon - f.cx, northing(pos.lat) - f.cy)).toBeLessThanOrEqual(
          area.radius + 1e-8,
        )
      }
    }
  },
)
