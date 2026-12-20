import { z } from "zod"
import { HOUR } from "@/lib/format"
const id = z.int().positive(),
  positive = z.number().nonnegative(),
  timestamp = z.iso.datetime()
const location = {
  id,
  name_kk: z.string().min(1),
  name_ru: z.string().min(1),
  name_en: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
}
export const slug = z.string().regex(/^[a-z0-9-]{1,64}$/)
const zone = z.string().refine((v) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: v })
    return v.includes("/")
  } catch {
    return false
  }
})
export const city = z.object({ ...location, slug, timezone: zone })
export const station = z.object({
  ...location,
  city_id: id,
  source: z.string(),
  is_active: z.boolean(),
})
export const observation = z.object({
  station_id: id,
  ts: timestamp,
  pm25: positive,
  pm10: positive.nullable(),
  temp: z.number().nullable(),
  humidity: positive.max(100).nullable(),
  wind_speed: positive.nullable(),
  quality_flag: z.string(),
})
export const stationLatest = station.extend({
  latest: observation.nullable(),
  aqi: z.int().min(0).max(500).nullable(),
})
export const horizon = z.int().min(0).max(48)
const quantiles = { p10: positive, p50: positive, p90: positive }
export const point = z
  .strictObject({ target_ts: timestamp, horizon_h: horizon, ...quantiles })
  .refine((x) => x.p10 <= x.p50 && x.p50 <= x.p90)
export const driver = z.strictObject({
  driver_key: z.enum(["low_wind", "inversion", "heating", "wind"]),
  direction: z.enum(["up", "down"]),
  strength: positive.max(1),
})
export const forecast = z
  .strictObject({
    station_id: id,
    issued_at: timestamp,
    model_version: z.string().min(1),
    hours: z.array(point).length(49),
    drivers: z.array(driver),
  })
  .refine(
    (f) =>
      f.hours.every(
        (p, i) =>
          i === p.horizon_h && Date.parse(p.target_ts) === Date.parse(f.issued_at) + HOUR * i,
      ) && new Set(f.drivers.map((d) => d.driver_key)).size === f.drivers.length,
  )
export const metric = z.strictObject({
  model_version: z.string().min(1),
  horizon_h: horizon,
  mae: positive,
  rmse: positive,
  mae_persistence: positive,
  event_f1: positive.max(1).nullable(),
  evaluated_at: timestamp,
})
export const batch = z.strictObject({
  forecasts: z.array(forecast),
  model_metrics: z.array(metric),
})
export const gridValue = point.extend({ station_id: id, issued_at: timestamp })
// Live CAMS gives deterministic PM2.5 only. Keep the pipeline quantile contract strict.
export const camsPoint = z.strictObject({
  target_ts: timestamp,
  horizon_h: horizon,
  pm25: positive,
})
const origin = { station_id: id, model_version: z.literal("cams-global"), retrieved_at: timestamp }
export const camsForecast = z
  .strictObject({ ...origin, hours: z.array(camsPoint).length(49) })
  .refine((f) =>
    f.hours.every(
      (p, i) =>
        p.horizon_h === i &&
        Date.parse(p.target_ts) === Math.floor(Date.parse(f.retrieved_at) / HOUR) * HOUR + i * HOUR,
    ),
  )
const camsGrid = camsPoint.extend(origin)
export type Prediction = Forecast | z.infer<typeof camsForecast>
export type PredictionPoint = Point | z.infer<typeof camsPoint>
export const endpoints = {
  cities: z.array(city),
  stations: z.array(stationLatest),
  forecast: z.union([forecast, camsForecast]).nullable(),
  "forecast/grid": z.array(z.union([gridValue, camsGrid])),
  history: z.array(observation),
  metrics: z.array(metric),
}
export const failure = z.object({ error: z.enum(["invalid_query", "unavailable"]) })
export const envelope = <T extends z.ZodType>(schema: T) =>
  z.object({ demo: z.boolean(), data: schema })
const stationQuery = z.object({ station: z.coerce.number().pipe(id) })
export const inputs = {
  cities: z.object({}),
  stations: z.object({ city: slug }),
  forecast: stationQuery,
  "forecast/grid": z.object({
    city: slug,
    h: z.string().regex(/^\d+$/).pipe(z.coerce.number()).pipe(horizon),
  }),
  history: stationQuery
    .extend({ from: timestamp, to: timestamp })
    .refine(
      (x) =>
        Date.parse(x.from) <= Date.parse(x.to) &&
        Date.parse(x.to) - Date.parse(x.from) <= 366 * 24 * HOUR,
    ),
  metrics: z.object({}),
}
export type Key = keyof typeof endpoints
export type Output<K extends Key> = z.output<(typeof endpoints)[K]>
export type City = z.infer<typeof city>
export type Station = z.infer<typeof station>
export type Latest = z.infer<typeof stationLatest>
export type Forecast = z.infer<typeof forecast>
export type Observation = z.infer<typeof observation>
export type Metric = z.infer<typeof metric>
export type GridValue = z.infer<typeof gridValue>
export type Point = z.infer<typeof point>
