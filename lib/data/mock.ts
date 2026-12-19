import { astanaZone, defaultCity } from "@/config/site"
import { localHour, HOUR } from "@/lib/format"
import { withLatest, type DataProvider } from "./provider"
import type { Station, Forecast, Observation } from "@/lib/contracts"
export const capital = {
  id: 1,
  slug: defaultCity,
  name_kk: "Астана",
  name_ru: "Астана",
  name_en: "Astana",
  lat: 51.139,
  lon: 71.43,
  timezone: astanaZone,
}
const sites: [string, string, string, number, number, number][] = [
  ["Бәйтерек", "Байтерек", "Baiterek", 51.1282, 71.4305, 0],
  ["Хан Шатыр", "Хан Шатыр", "Khan Shatyr", 51.1325, 71.4036, 4],
  ["Ботаникалық бақ", "Ботанический сад", "Botanical Garden", 51.105, 71.422, -8],
  ["EXPO", "ЭКСПО", "EXPO", 51.09, 71.415, -3],
  ["Орталық саябақ", "Центральный парк", "Central Park", 51.155, 71.42, -5],
  ["Астана-1 вокзалы", "Вокзал Астана-1", "Astana-1 Station", 51.195, 71.41, 18],
  ["Президент саябағы", "Президентский парк", "Presidential Park", 51.121, 71.462, -4],
  ["Оңтүстік-Шығыс", "Юго-Восток", "Southeast", 51.132, 71.51, 12],
  ["Жастар шағын ауданы", "Микрорайон Жастар", "Zhastar", 51.168, 71.455, 9],
]
export const demoStations: Station[] = sites.map(([name_kk, name_ru, name_en, lat, lon], i) => ({
  id: i + 1,
  city_id: 1,
  name_kk,
  name_ru,
  name_en,
  lat,
  lon,
  source: "synthetic",
  is_active: true,
}))
const round = (x: number) => Math.round(x * 10) / 10
const iso = (ts: number) => new Date(ts).toISOString()
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898 + 247) * 43758.5453
  return x - Math.floor(x)
}
function conditions(id: number, time: number) {
  const h = localHour(capital.timezone, time),
    k = time / HOUR
  const wind = 2.9 + 2.4 * Math.sin(k / 16) + 0.45 * Math.cos(k / 5)
  const calm = Math.max(0, 1.65 - wind)
  const base =
    19 +
    7 * Math.cos(((h - 2) * Math.PI) / 12) +
    11 * Math.exp(-((h - 8) ** 2) / 7) +
    6 * Math.exp(-((h - 21) ** 2) / 6)
  const pm =
    base + sites[id - 1][5] + calm * 14 + 3 * Math.sin(k / 3 + id) + noise(k + id * 300) * 2
  return {
    pm: round(Math.max(2, pm)),
    wind: round(Math.max(0.1, wind)),
    temp: round(-15 - 6 * Math.cos((h * Math.PI) / 12) + 3 * Math.sin(k / 40)),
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
    return [capital]
  }
  async stations(city: string) {
    const now = this.now()
    return city === capital.slug ? demoStations.map((s) => withLatest(s, observe(s.id, now))) : []
  }
  async forecast(id: number): Promise<Forecast | null> {
    if (!sites[id - 1]) return null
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
    return city === capital.slug
      ? demoStations.map((s) => ({
          station_id: s.id,
          issued_at: iso(now),
          ...predict(s.id, now, h),
        }))
      : []
  }
  async history(id: number, from: string, to: string) {
    if (!sites[id - 1]) return []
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
