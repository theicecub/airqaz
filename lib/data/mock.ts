import { byStation, cityStations, demoCities } from "./demo-sites"
import { localHour, HOUR } from "@/lib/format"
import { withLatest, type DataProvider } from "./provider"
import type { Forecast, Observation } from "@/lib/contracts"
const round = (x: number) => Math.round(x * 10) / 10
const iso = (ts: number) => new Date(ts).toISOString()
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898 + 247) * 43758.5453
  return x - Math.floor(x)
}
function conditions(id: number, time: number) {
  const { city, pmOffset, windPhase, winterTemp } = byStation.get(id)!
  const h = localHour(city.timezone, time),
    k = time / HOUR
  const wind = 2.9 + 2.4 * Math.sin(k / 16 + windPhase) + 0.45 * Math.cos(k / 5)
  const calm = Math.max(0, 1.65 - wind)
  const base =
    19 +
    7 * Math.cos(((h - 2) * Math.PI) / 12) +
    11 * Math.exp(-((h - 8) ** 2) / 7) +
    6 * Math.exp(-((h - 21) ** 2) / 6)
  const pm = base + pmOffset + calm * 14 + 3 * Math.sin(k / 3 + id) + noise(k + id * 300) * 2
  return {
    pm: round(Math.max(2, pm)),
    wind: round(Math.max(0.1, wind)),
    temp: round(winterTemp - 6 * Math.cos((h * Math.PI) / 12) + 3 * Math.sin(k / 40)),
    humidity: Math.round(72 + 12 * Math.sin(k / 7)),
  }
}
function observe(id: number, ts: number): Observation {
  const { pm, wind, temp, humidity } = conditions(id, ts)
  return {
    station_id: id,
    ts: iso(ts),
    pm25: pm,
    pm10: round(pm * 1.38),
    temp,
    humidity,
    wind_speed: wind,
    quality_flag: "synthetic",
  }
}
function predict(id: number, start: number, h: number) {
  const ts = start + h * HOUR
  const p50 = conditions(id, ts).pm
  const spread = 2 + h * 0.18 + p50 * 0.16
  return {
    target_ts: iso(ts),
    horizon_h: h,
    p50,
    p10: round(Math.max(0, p50 - spread)),
    p90: round(p50 + spread * 1.2),
  }
}
export class MockProvider implements DataProvider {
  constructor(private clock = Date.now) {}
  private now() {
    return Math.floor(this.clock() / HOUR) * HOUR
  }
  async cities() {
    return demoCities
  }
  async stations(city: string) {
    const now = this.now()
    return cityStations(city).map((s) => withLatest(s, observe(s.id, now)))
  }
  async forecast(id: number): Promise<Forecast | null> {
    if (!byStation.has(id)) return null
    const now = this.now(),
      wind = conditions(id, now).wind
    const hours = Array.from({ length: 49 }, (_, h) => predict(id, now, h))
    return {
      station_id: id,
      issued_at: iso(now),
      hours,
      model_version: "synthetic-v1",
      drivers: [
        wind < 2.5
          ? { driver_key: "low_wind", strength: 0.85, direction: "up" }
          : { driver_key: "wind", strength: 0.65, direction: "down" },
        { driver_key: "heating", strength: 0.7, direction: "up" },
        { driver_key: "inversion", strength: 0.54, direction: "up" },
      ],
    }
  }
  async grid(city: string, h: number) {
    const now = this.now()
    return cityStations(city).map((s) => ({
      station_id: s.id,
      issued_at: iso(now),
      ...predict(s.id, now, h),
    }))
  }
  async history(id: number, from: string, to: string) {
    if (!byStation.has(id)) return []
    const now = this.now(),
      result: Observation[] = []
    for (
      let ts = Math.max(now - 335 * HOUR, Math.ceil(Date.parse(from) / HOUR) * HOUR);
      ts <= Math.min(now, Date.parse(to));
      ts += HOUR
    )
      result.push(observe(id, ts))
    return result
  }
  async metrics() {
    return []
  }
}
