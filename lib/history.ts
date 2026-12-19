import { localDay, localHour, HOUR } from "./format"
import { air } from "./aqi"
import type { Observation } from "./contracts"
export const dayMs = 24 * HOUR
export function addDays(day: string, offset: number) {
  return new Date(Date.parse(day) + offset * dayMs).toISOString().slice(0, 10)
}
// Find the first instant of a local calendar day, even on offset transitions.
export function midnight(day: string, zone: string) {
  let low = Date.parse(day) - dayMs,
    high = low + 2 * dayMs
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (localDay(zone, mid) < day) low = mid
    else high = mid
  }
  return high
}
export function interval(start: string, end: string, zone: string) {
  return {
    from: new Date(midnight(start, zone)).toISOString(),
    to: new Date(midnight(addDays(end, 1), zone) - 1).toISOString(),
  }
}
export function mean(rows: Observation[]) {
  return rows.reduce((sum, row) => sum + row.pm25, 0) / rows.length
}
export function daily(rows: Observation[], zone: string) {
  const groups = new Map<string, Observation[]>()
  for (const row of rows) {
    const day = localDay(zone, row.ts)
    const group = groups.get(day) ?? []
    group.push(row)
    groups.set(day, group)
  }
  return Array.from(groups, ([day, items]) => {
    const cells = Array.from({ length: 24 }, () => [] as Observation[])
    for (const item of items) cells[localHour(zone, item.ts)].push(item)
    return {
      day,
      mean: mean(items),
      max: Math.max(...items.map((row) => row.pm25)),
      cells: cells.map((items) => (items.length ? mean(items) : null)),
    }
  })
}
export function csv(rows: Observation[], zone: string) {
  const body = rows.map((o) => [
    o.station_id,
    o.ts,
    localDay(zone, o.ts),
    localHour(zone, o.ts),
    o.pm25,
    air(o.pm25).aqi,
  ])
  return (
    [
      "station_id,ts_utc,local_day,local_hour,pm25_ug_m3,aqi",
      ...body.map((row) => row.join(",")),
    ].join("\r\n") + "\r\n"
  )
}
