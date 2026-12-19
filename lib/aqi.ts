import { breakpoints } from "@/config/aqi"
export function concentration(pm: number) {
  if (!Number.isFinite(pm) || pm < 0) throw new RangeError("Invalid PM2.5")
  return Math.trunc(pm * 10) / 10
}
export function air(pm: number) {
  const value = Math.min(breakpoints[5].max, concentration(pm))
  const { min, max, lo, hi, category } = breakpoints.find((b) => value <= b.max)!
  const aqi = Math.round(lo + ((value - min) * (hi - lo)) / (max - min))
  return { aqi, category, color: `var(--${category})` }
}
