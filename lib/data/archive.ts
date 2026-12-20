import { gunzipSync } from "node:zlib"
import { parse } from "csv-parse/sync"
import { z } from "zod"
import { tabigatBase } from "@/config/networks"
import type { Observation } from "@/lib/contracts"
import { HOUR } from "@/lib/format"

const source =
  "https://raw.githubusercontent.com/qazybekb/AirDatakz-OpenData/main/astana/pm25.csv.gz"
type Index = Map<number, [number, number][]>
const columns = z
  .tuple([
    z.literal("datetime_utc"),
    z.literal("station_id"),
    z.literal("station_name"),
    z.literal("source"),
    z.literal("lat"),
    z.literal("lon"),
    z.literal("value_ugm3"),
    z.literal("raw_value"),
    z.literal("raw_unit"),
    z.literal("conversion_note"),
  ])
  .rest(z.string())
export function parseArchive(text: string) {
  const index: Index = new Map()
  let header = true
  parse(text, {
    bom: true,
    skip_empty_lines: true,
    on_record: (fields: string[]) => {
      if (header) {
        columns.parse(fields)
        header = false
        return null
      }
      const [ts, id, , network, , , value, , unit, conversion] = fields
      if (
        !/^kgmt_\d+$/.test(id) ||
        !["kgmt", "kgmt_auto"].includes(network) ||
        unit !== "mg/m3" ||
        conversion !== "exact_mg_to_ug" ||
        !value.trim()
      )
        return null
      const station = tabigatBase + Number(id.slice(5)),
        time = Date.parse(ts.replace(" ", "T")),
        pm = Number(value)
      if (
        !ts.endsWith("+00:00") ||
        !Number.isFinite(time) ||
        time % HOUR !== 0 ||
        !Number.isFinite(pm) ||
        pm < 0
      )
        return null
      const list = index.get(station) ?? []
      list.push([time, pm])
      index.set(station, list)
      return null
    },
  })
  if (!index.size) throw Error("Archive unavailable")
  return index
}
let pending: Promise<Index> | undefined
let expires = 0
async function download() {
  const res = await fetch(source, { cache: "no-store", signal: AbortSignal.timeout(18000) })
  if (!res.ok) throw Error("Archive fetch failed")
  const buffer = Buffer.from(await res.arrayBuffer())
  return parseArchive(gunzipSync(buffer, { maxOutputLength: 64 * 1024 * 1024 }).toString("utf8"))
}
export async function astanaHistory(id: number, from: number, to: number): Promise<Observation[]> {
  if (!pending || Date.now() >= expires) {
    expires = Date.now() + HOUR
    pending = download().catch((e: unknown) => {
      pending = undefined
      throw e
    })
  }
  const entries = (await pending).get(id) ?? []
  const selected = new Map(entries.filter(([ts]) => ts >= from && ts <= to))
  return Array.from(selected.entries())
    .sort(([a], [b]) => a - b)
    .map(([ts, pm25]) => ({
      station_id: id,
      ts: new Date(ts).toISOString(),
      pm25,
      pm10: null,
      temp: null,
      wind_speed: null,
      humidity: null,
      quality_flag: "airdata-kgmt-hourly",
    }))
}
