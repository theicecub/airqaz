import { HOUR } from "./format"
import type { PredictionPoint, Prediction } from "./contracts"
export const horizons = [0, 3, 6, 12, 24, 48]
export function predicted(p: PredictionPoint) {
  return "pm25" in p ? p.pm25 : p.p50
}
export function forecastTime(f: Prediction) {
  return "retrieved_at" in f ? f.retrieved_at : f.issued_at
}
export function bestHour(hours: PredictionPoint[], now: number) {
  return hours
    .filter((p) => Date.parse(p.target_ts) >= now && Date.parse(p.target_ts) < now + 24 * HOUR)
    .sort((a, b) => predicted(a) - predicted(b))[0]
}
export type Sample = { lat: number; lon: number; value: number }
export function interpolate(points: Sample[], lat: number, lon: number) {
  let total = 0,
    weights = 0
  const cos = Math.cos((lat * Math.PI) / 180)
  for (const point of points) {
    const d = (point.lat - lat) ** 2 + ((point.lon - lon) * cos) ** 2
    if (d < 1e-12) return point.value
    total += point.value / d
    weights += 1 / d
  }
  return weights ? total / weights : null
}
