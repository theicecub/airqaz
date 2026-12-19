import {
  pgTable,
  integer,
  doublePrecision as real,
  boolean,
  text,
  timestamp,
  primaryKey,
  check,
  index,
} from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
const names = () => ({
  name_kk: text().notNull(),
  name_ru: text().notNull(),
  name_en: text().notNull(),
  lat: real().notNull(),
  lon: real().notNull(),
})
const instant = () => timestamp({ withTimezone: true, precision: 3 }).notNull()
export const cities = pgTable("cities", {
  id: integer().generatedByDefaultAsIdentity().primaryKey(),
  slug: text().unique().notNull(),
  ...names(),
  timezone: text().notNull(),
})
export const stations = pgTable(
  "stations",
  {
    id: integer().generatedByDefaultAsIdentity().primaryKey(),
    city_id: integer()
      .notNull()
      .references(() => cities.id),
    ...names(),
    source: text().notNull(),
    is_active: boolean().notNull().default(true),
  },
  (t) => [index("stations_by_city").on(t.city_id, t.is_active)],
)
const stationId = () =>
  integer()
    .notNull()
    .references(() => stations.id)
export const observations = pgTable(
  "observations",
  {
    station_id: stationId(),
    ts: instant(),
    pm25: real().notNull(),
    pm10: real(),
    temp: real(),
    humidity: real(),
    wind_speed: real(),
    quality_flag: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.station_id, t.ts] }),
    check("pm_nonnegative", sql`${t.pm25}>=0`),
  ],
)
export const forecasts = pgTable(
  "forecasts",
  {
    station_id: stationId(),
    issued_at: instant(),
    target_ts: instant(),
    horizon_h: integer().notNull(),
    p10: real().notNull(),
    p50: real().notNull(),
    p90: real().notNull(),
    model_version: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.station_id, t.issued_at, t.horizon_h] }),
    index("grid_by_horizon").on(t.horizon_h, t.station_id, t.issued_at),
    check(
      "forecast_range",
      sql`${t.horizon_h} between 0 and 48 and ${t.target_ts}=${t.issued_at} + ${t.horizon_h} * interval '1 hour'`,
    ),
    check("ordered_quantiles", sql`0<=${t.p10} and ${t.p10}<=${t.p50} and ${t.p50}<=${t.p90}`),
  ],
)
export const forecastDrivers = pgTable(
  "forecast_drivers",
  {
    station_id: stationId(),
    issued_at: instant(),
    driver_key: text({ enum: ["low_wind", "wind", "inversion", "heating"] }).notNull(),
    direction: text({ enum: ["up", "down"] }).notNull(),
    strength: real().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.station_id, t.issued_at, t.driver_key] }),
    check("driver_range", sql`${t.strength} between 0 and 1 and ${t.direction} in ('up','down')`),
  ],
)
export const modelMetrics = pgTable(
  "model_metrics",
  {
    model_version: text().notNull(),
    horizon_h: integer().notNull(),
    mae: real().notNull(),
    rmse: real().notNull(),
    mae_persistence: real().notNull(),
    event_f1: real(),
    evaluated_at: instant(),
  },
  (t) => [
    primaryKey({ columns: [t.model_version, t.evaluated_at, t.horizon_h] }),
    check(
      "metric_ranges",
      sql`${t.horizon_h} between 0 and 48 and ${t.mae}>=0 and ${t.rmse}>=0 and ${t.mae_persistence}>=0 and ${t.event_f1} between 0 and 1`,
    ),
  ],
)
