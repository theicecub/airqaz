import { z } from "zod"
import { cities, networks, tabigatBase, type Network } from "@/config/networks"
import { HOUR } from "@/lib/format"
import { camsForecast, type Observation, type Station } from "@/lib/contracts"
import { withLatest, type DataProvider } from "./provider"
import { astanaHistory } from "./archive"

const wfs =
  "https://tabigat.gov.kz/geoserver/gis/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=gis:layer_48572&outputFormat=application/json&maxFeatures=5000&srsName=EPSG:4326"
const gradient = "https://map-data.airgradient.com/map/api/v1"
const sourceTime = z.iso.datetime({ offset: true })
const concentration = z.number().nonnegative()
const postSchema = z.object({
  geometry: z.object({ type: z.literal("Point"), coordinates: z.tuple([z.number(), z.number()]) }),
  properties: z.object({
    attr_48574: sourceTime,
    attr_48575: z.int().positive(),
    attr_48577: concentration,
  }),
})
const sensorSchema = z.object({
  locationId: z.int().positive(),
  latitude: z.number(),
  longitude: z.number(),
  dataSource: z.literal("AirGradient"),
  measuredAt: sourceTime,
  pm25: concentration,
})
const hourlySchema = z.object({
  data: z.array(z.object({ timebucket: sourceTime, value: z.number().nullable() })),
})
const camsSchema = z.array(
  z.object({
    latitude: z.number(),
    longitude: z.number(),
    location_id: z.int().optional(),
    utc_offset_seconds: z.literal(0),
    hourly_units: z.object({ time: z.literal("unixtime"), pm2_5: z.enum(["μg/m³", "µg/m³"]) }),
    hourly: z.object({ time: z.array(z.int()), pm2_5: z.array(concentration.nullable()) }),
  }),
)
const byCity = (slug: string) => networks.find((n) => n.city.slug === slug)
const byId = (id: number) => networks.find((n) => n.stations.some((s) => s.id === id))

export function observation(id: number, ts: string, pm25: number, source: string): Observation {
  return {
    station_id: id,
    ts: new Date(ts).toISOString(),
    pm25,
    quality_flag: source,
    pm10: null,
    temp: null,
    wind_speed: null,
    humidity: null,
  }
}
export async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12500) })
  if (!response.ok) throw Error("Monitoring provider unavailable")
  return response.json()
}
export function parseStations(network: Network, data: unknown, now: number) {
  const { stations, city } = network
  const kg = city.slug === "astana"
  const rows = kg
    ? z.object({ type: z.literal("FeatureCollection"), features: z.array(z.unknown()) }).parse(data)
        .features
    : z.object({ data: z.array(z.unknown()) }).parse(data).data
  const readings = new Map<number, Observation>()
  function add(id: number, lat: number, lon: number, ts: string, pm: number) {
    const s = stations.find((it) => it.id === id)
    if (!s || Math.abs(s.lat - lat) > 0.003 || Math.abs(s.lon - lon) > 0.003) return
    const time = Date.parse(ts)
    if (time > now || time < now - 6 * HOUR) return
    const old = readings.get(id)
    if (!old || time > Date.parse(old.ts)) readings.set(id, observation(id, ts, pm, s.source))
  }
  for (const row of rows) {
    if (kg) {
      const parsed = postSchema.safeParse(row)
      if (!parsed.success) continue
      const { geometry, properties: p } = parsed.data
      const [lon, lat] = geometry.coordinates
      // WFS layer 48572: station ID, UTC time, PM2.5 in mg/m³ (not µg/m³).
      add(tabigatBase + p.attr_48575, lat, lon, p.attr_48574, Math.round(p.attr_48577 * 1e6) / 1000)
    } else {
      const parsed = sensorSchema.safeParse(row)
      if (!parsed.success) continue
      const s = parsed.data
      add(s.locationId, s.latitude, s.longitude, s.measuredAt, s.pm25)
    }
  }
  // Keep the directory available for history and forecasts during a sensor outage.
  return stations.map((s) => withLatest(s, readings.get(s.id) ?? null))
}
function stationUrl({ stations, city }: Network) {
  if (city.slug === "astana") return wfs
  const x = stations.map((s) => s.lon),
    y = stations.map((s) => s.lat)
  const box = `xmin=${Math.min(...x) - 0.01}&xmax=${Math.max(...x) + 0.01}&ymin=${Math.min(...y) - 0.01}&ymax=${Math.max(...y) + 0.01}`
  return `${gradient}/measurements/current/area?measure=pm25&dataSources=AirGradient&zoom=14&${box}`
}
export function parseCams(sites: Station[], data: unknown, now: number) {
  const results = camsSchema.length(sites.length).parse(data)
  const start = Math.floor(now / HOUR) * 3600
  return sites.map((s, i) => {
    const r = results[i]
    if (
      (r.location_id ?? 0) !== i ||
      Math.abs(r.latitude - s.lat) > 0.5 ||
      Math.abs(r.longitude - s.lon) > 0.5
    )
      throw Error("Wrong forecast location")
    const offset = r.hourly.time.indexOf(start)
    if (offset < 0) throw Error("No current CAMS forecast")
    const hours = Array.from({ length: 49 }, (_, h) => ({
      horizon_h: h,
      target_ts: new Date(r.hourly.time[offset + h] * 1000).toISOString(),
      pm25: r.hourly.pm2_5[offset + h],
    }))
    return camsForecast.parse({
      station_id: s.id,
      model_version: "cams-global",
      retrieved_at: new Date(now).toISOString(),
      hours,
    })
  })
}
/** Adjust the coarse regional model to the recent level and daily pattern at one site. */
export function calibrateCams(
  forecast: ReturnType<typeof parseCams>[number],
  history: Observation[],
  current: Observation | null,
) {
  if (!history.length && !current) return forecast

  const rows = history
    .filter((row) => row.station_id === forecast.station_id && Number.isFinite(row.pm25))
    .sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))
  const recent = rows.filter((row) => Date.parse(row.ts) >= Date.parse(forecast.retrieved_at) - 24 * HOUR)
  const avg = (values: Observation[]) =>
    values.length ? values.reduce((sum, row) => sum + row.pm25, 0) / values.length : null
  const dayMean = avg(recent) ?? avg(rows)
  const latest = current ?? rows.at(-1) ?? null
  if (dayMean == null && !latest) return forecast

  // A robust station level combines the latest reading with the last day's mean.
  const localLevel = latest && dayMean != null ? latest.pm25 * 0.65 + dayMean * 0.35 : latest?.pm25 ?? dayMean!
  const residual = localLevel - forecast.hours[0].pm25
  const hourBuckets = new Map<number, number[]>()
  for (const row of rows) {
    const age = Date.parse(forecast.retrieved_at) - Date.parse(row.ts)
    if (age < 0 || age > 14 * 24 * HOUR) continue
    const hour = new Date(row.ts).getUTCHours()
    hourBuckets.set(hour, [...(hourBuckets.get(hour) ?? []), row.pm25])
  }
  const hourMeans = new Map(Array.from(hourBuckets, ([hour, values]) => [
    hour,
    values.reduce((sum, value) => sum + value, 0) / values.length,
  ]))
  const profileMean = hourMeans.size
    ? Array.from(hourMeans.values()).reduce((sum, value) => sum + value, 0) / hourMeans.size
    : null

  return {
    ...forecast,
    hours: forecast.hours.map((point) => {
      const hour = new Date(point.target_ts).getUTCHours()
      const diurnal = profileMean == null ? 0 : (hourMeans.get(hour) ?? profileMean) - profileMean
      const persistence = residual * Math.exp(-point.horizon_h / 18)
      const localPattern = diurnal * 0.35 * Math.exp(-point.horizon_h / 36)
      const anchored = point.horizon_h === 0 && latest ? latest.pm25 : point.pm25 + persistence + localPattern
      return { ...point, pm25: Math.max(0, Math.round(anchored * 10) / 10) }
    }),
  }
}
type Reader = (url: string) => Promise<unknown>
export class LiveProvider implements DataProvider {
  constructor(
    private readonly clock = Date.now,
    private readonly read: Reader = readJson,
  ) {}
  async cities() {
    return cities
  }
  async stations(slug: string) {
    const n = byCity(slug)
    if (!n) return []
    return parseStations(n, await this.read(stationUrl(n)), this.clock())
  }
  private cache = new Map<
    string,
    { until: number; request: Promise<ReturnType<typeof parseCams>> }
  >()
  private runs({ city, stations }: Network) {
    const now = this.clock(),
      cached = this.cache.get(city.slug)
    if (cached && now < cached.until) return cached.request
    const lat = stations.map((s) => s.lat).join(","),
      lon = stations.map((s) => s.lon).join(",")
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5&forecast_days=4&domains=cams_global&timeformat=unixtime`
    const request = this.read(url)
      .then(async (data) => {
        const raw = parseCams(stations, data, now)
        const from = new Date(now - 14 * 24 * HOUR).toISOString()
        const to = new Date(now).toISOString()
        const [currentReadings, histories] = await Promise.all([
          this.read(stationUrl({ city, stations })).then((latest) => parseStations({ city, stations }, latest, now)).catch(() => []),
          Promise.all(stations.map((station) => this.history(station.id, from, to).catch(() => []))),
        ])
        const current = new Map(currentReadings.map((station) => [station.id, station.latest]))
        return raw.map((forecast, index) =>
          calibrateCams(forecast, histories[index], current.get(forecast.station_id) ?? null),
        )
      })
      .catch((e: unknown) => {
        this.cache.delete(city.slug)
        throw e
      })
    this.cache.set(city.slug, {
      until: Math.min(now + 600000, (Math.floor(now / HOUR) + 1) * HOUR),
      request,
    })
    return request
  }
  async forecast(id: number) {
    const n = byId(id)
    return n ? ((await this.runs(n)).find((f) => f.station_id === id) ?? null) : null
  }
  async grid(slug: string, h: number) {
    const n = byCity(slug)
    if (!n) return []
    return (await this.runs(n)).map(({ hours, ...base }) => ({ ...base, ...hours[h] }))
  }
  async history(id: number, from: string, to: string) {
    const n = byId(id)
    if (!n) return []
    const start = Date.parse(from),
      end = Math.min(Date.parse(to), this.clock())
    if (start > end) return []
    if (n.city.slug === "astana") return astanaHistory(id, start, end)
    const params = new URLSearchParams({
      measure: "pm25",
      bucketSize: "1h",
      start: from,
      end: new Date(end).toISOString(),
    })
    const result = hourlySchema.parse(
      await this.read(`${gradient}/locations/${id}/measures/history?${params}`),
    )
    const rows = new Map<number, Observation>()
    for (const { timebucket, value } of result.data) {
      const time = Date.parse(timebucket)
      if (value != null && value >= 0 && time >= start && time <= end && time % HOUR === 0)
        rows.set(time, observation(id, timebucket, value, "airgradient-hourly"))
    }
    return Array.from(rows.values()).sort((a, b) => a.ts.localeCompare(b.ts))
  }
  async metrics() {
    return []
  }
}
