import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"
import { and, asc, desc, eq, gte, inArray, lte, notInArray } from "drizzle-orm"
import { connect } from "@/db/client"
import {
  stations as s,
  cities as c,
  forecasts as f,
  forecastDrivers as d,
  observations as o,
  modelMetrics as m,
} from "@/db/schema"
import { withLatest, type DataProvider } from "./provider"
import type { Forecast } from "@/lib/contracts"
const clean = notInArray(o.quality_flag, ["invalid", "synthetic"])
const visible = eq(s.is_active, true)
function reading(r: typeof o.$inferSelect) {
  return { ...r, ts: r.ts.toISOString() }
}
function point(r: typeof f.$inferSelect) {
  return {
    target_ts: r.target_ts.toISOString(),
    horizon_h: r.horizon_h,
    p10: r.p10,
    p50: r.p50,
    p90: r.p90,
  }
}
export class DbProvider implements DataProvider {
  constructor(private db: PostgresJsDatabase = connect().db) {}
  async cities() {
    return this.db.select().from(c).orderBy(c.id)
  }
  async stations(slug: string) {
    const rows = await this.db
      .select({ station: s })
      .from(s)
      .innerJoin(c, eq(s.city_id, c.id))
      .where(and(eq(c.slug, slug), visible))
      .orderBy(s.id)
    if (!rows.length) return []
    const latest = await this.db
      .selectDistinctOn([o.station_id])
      .from(o)
      .where(
        and(
          inArray(
            o.station_id,
            rows.map((r) => r.station.id),
          ),
          clean,
          lte(o.ts, new Date()),
        ),
      )
      .orderBy(o.station_id, desc(o.ts))
    const lookup = new Map(latest.map((r) => [r.station_id, reading(r)]))
    return rows.map(({ station }) => withLatest(station, lookup.get(station.id) ?? null))
  }
  async forecast(id: number): Promise<Forecast | null> {
    const [current] = await this.db
      .select({ issued: f.issued_at })
      .from(f)
      .innerJoin(s, eq(s.id, f.station_id))
      .where(and(eq(f.station_id, id), visible, lte(f.issued_at, new Date())))
      .orderBy(desc(f.issued_at))
      .limit(1)
    if (!current) return null
    const rows = await this.db
      .select()
      .from(f)
      .where(and(eq(f.station_id, id), eq(f.issued_at, current.issued)))
      .orderBy(asc(f.horizon_h))
    if (!rows.length) return null
    const drivers = await this.db
      .select({ driver_key: d.driver_key, direction: d.direction, strength: d.strength })
      .from(d)
      .where(and(eq(d.station_id, id), eq(d.issued_at, current.issued)))
      .orderBy(desc(d.strength))
    return {
      station_id: id,
      issued_at: current.issued.toISOString(),
      model_version: rows[0].model_version,
      hours: rows.map(point),
      drivers,
    }
  }
  async grid(slug: string, h: number) {
    const rows = await this.db
      .selectDistinctOn([f.station_id], { forecast: f })
      .from(f)
      .innerJoin(s, eq(f.station_id, s.id))
      .innerJoin(c, eq(s.city_id, c.id))
      .where(and(eq(c.slug, slug), visible, eq(f.horizon_h, h), lte(f.issued_at, new Date())))
      .orderBy(f.station_id, desc(f.issued_at))
    return rows.map(({ forecast: r }) => ({
      ...point(r),
      station_id: r.station_id,
      issued_at: r.issued_at.toISOString(),
    }))
  }
  async history(id: number, from: string, to: string) {
    const rows = await this.db
      .select({ observation: o })
      .from(o)
      .innerJoin(s, eq(o.station_id, s.id))
      .where(
        and(
          eq(o.station_id, id),
          visible,
          clean,
          gte(o.ts, new Date(from)),
          lte(o.ts, new Date(to)),
        ),
      )
      .orderBy(o.ts)
    return rows.map((r) => reading(r.observation))
  }
  async metrics() {
    const [latest] = await this.db
      .select()
      .from(m)
      .orderBy(desc(m.evaluated_at), desc(m.model_version))
      .limit(1)
    if (!latest) return []
    const rows = await this.db
      .select()
      .from(m)
      .where(
        and(eq(m.evaluated_at, latest.evaluated_at), eq(m.model_version, latest.model_version)),
      )
      .orderBy(m.horizon_h)
    return rows.map((row) => ({ ...row, evaluated_at: row.evaluated_at.toISOString() }))
  }
}
