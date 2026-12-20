"use client"
import { useMemo, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Download } from "lucide-react"
import { useCity, changeCity } from "../shared/CityNavigation"
import { useApi } from "@/lib/query"
import { addDays, mean, daily, interval, csv, dayMs } from "@/lib/history"
import { number, date, localDay } from "@/lib/format"
import { air, concentration } from "@/lib/aqi"
import { categoryIcons, Reading } from "../shared/Reading"
import { CityPicker, StationPicker } from "../shared/Pickers"
import { Status } from "../shared/Status"
import { breakpoints } from "@/config/aqi"
import type { Observation } from "@/lib/contracts"
function Comparison({ station, today, zone }: { station: number; today: string; zone: string }) {
  const t = useTranslations()
  const last = new Date(today)
  last.setUTCFullYear(last.getUTCFullYear() - 1)
  const prior = last.toISOString().slice(0, 10)
  const load = (day: string) => ({ station, ...interval(addDays(day, -7), addDays(day, -1), zone) })
  const a = useApi("history", load(today)),
    b = useApi("history", load(prior))
  if (!a.data || !b.data) return <Status query={!a.data ? a : b} />
  if (daily(a.data, zone).length !== 7 || daily(b.data, zone).length !== 7) return null
  return (
    <section className="card compare">
      <div>
        <h3>{t("history.week")}</h3>
        <Reading value={mean(a.data)} />
      </div>
      <div>
        <h3>{t("history.last")}</h3>
        <Reading value={mean(b.data)} />
      </div>
    </section>
  )
}
function Results({ rows, zone }: { rows: Observation[]; zone: string }) {
  const l = useLocale(),
    t = useTranslations()
  const days = useMemo(() => daily(rows, zone), [rows, zone])
  const [active, setActive] = useState<string>()
  const showDay = (day: string) => date(l, "UTC", day, { month: "short", day: "numeric" })
  const summary = t("history.summary", {
    count: number(l, rows.length),
    mean: number(l, mean(rows), 1),
    max: number(l, Math.max(...days.map((d) => d.max)), 1),
    unit: t("common.unit"),
  })
  return (
    <>
      <section className="card">
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <h2>{t("history.heat")}</h2>
          <span className="muted small">{t("history.timezone", { zone })}</span>
        </div>
        <p className="muted small my-3" id="history-summary">
          {summary} {t("live.historyKey")}
        </p>
        <div className="heat-scroll">
          <table aria-label={t("history.heat")} aria-describedby="history-summary">
            <thead>
              <tr>
                <th scope="col">{t("history.date")}</th>
                {Array.from({ length: 24 }, (_, i) => (
                  <th scope="col" key={i}>
                    {number(l, i)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{showDay(d.day)}</th>
                  {d.cells.map((pm, h) => {
                    if (pm == null) return <td key={h} aria-label={t("common.none")} />
                    const { category, aqi } = air(pm)
                    const label = `${showDay(d.day)} · ${number(l, h)}:00 · ${number(l, concentration(pm), 1)} ${t("common.unit")} · ${number(l, aqi)} ${t("common.aqi")} · ${t("categories." + category)}`
                    return (
                      <td key={h}>
                        <button
                          className={"level-" + category}
                          aria-label={label}
                          title={label}
                          onClick={() => setActive(label)}
                          onMouseEnter={() => setActive(label)}
                          onFocus={() => setActive(label)}
                        >
                          {number(l, concentration(pm), 1)}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p aria-live="polite" className="small mt-2 min-h-7">
          {active || <Reading value={rows[rows.length - 1].pm25} />}
        </p>
        <div className="flex gap-2 flex-wrap mt-3">
          {breakpoints.map((b) => {
            const Icon = categoryIcons[b.category]
            return (
              <span key={b.category} className="heat-label">
                <span className={"level-" + b.category}>
                  <Icon aria-hidden size={16} />
                </span>
                {t("categories." + b.category)}
              </span>
            )
          })}
        </div>
      </section>
      <figure className="card" aria-describedby="history-summary">
        <h2>{t("history.daily")}</h2>
        <figcaption className="flex flex-wrap gap-4 my-4 small">
          <span>
            {t("common.pm")} · {t("common.unit")}
          </span>
          <span className="series">{t("history.mean")}</span>
          <span className="series max">{t("history.max")}</span>
        </figcaption>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={days} margin={{ top: 12, right: 14, bottom: 4, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
              <XAxis
                dataKey="day"
                tickFormatter={showDay}
                minTickGap={20}
                tick={{ fill: "var(--sub)", fontSize: 12 }}
              />
              <YAxis
                width={36}
                tickFormatter={(v) => number(l, v)}
                tick={{ fill: "var(--sub)", fontSize: 12 }}
              />
              <Line
                dataKey="mean"
                stroke="var(--accent)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                dataKey="max"
                stroke="var(--chart-max)"
                strokeWidth={2.5}
                strokeDasharray="6 3"
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Tooltip
                content={({ active, label }) => {
                  const d = days.find((d) => d.day === label)
                  return active && d ? (
                    <div className="card p-3 small">
                      <b>{showDay(d.day)}</b>
                      <p>
                        {t("history.mean")} · <Reading value={d.mean} />
                      </p>
                      <p>
                        {t("history.max")} · <Reading value={d.max} />
                      </p>
                    </div>
                  ) : null
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </>
  )
}
function Range({ zone, station }: { zone: string; station: number }) {
  const t = useTranslations(),
    today = localDay(zone, Date.now())
  const [start, setStart] = useState(addDays(today, -13)),
    [end, setEnd] = useState(today)
  const valid =
    !!start && !!end && start <= end && Date.parse(end) - Date.parse(start) < 365 * dayMs
  const bounds = useMemo(() => (valid ? interval(start, end, zone) : {}), [valid, start, end, zone])
  const q = useApi("history", { station, ...bounds }, valid)
  function download() {
    if (!q.data) return
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv(q.data, zone)], { type: "text/csv;charset=utf-8" }))
    a.download = `pm25-${station}-${start}-${end}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <>
      <div className="range">
        <label>
          {t("history.from")}
          <input
            type="date"
            value={start}
            max={end || today}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          {t("history.to")}
          <input
            type="date"
            value={end}
            min={start}
            max={today}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <button className="btn primary" disabled={!q.data?.length || !valid} onClick={download}>
          <Download size={17} />
          {t("history.csv")}
        </button>
      </div>
      {!valid ? (
        <p role="alert">{t("history.invalid")}</p>
      ) : q.data?.length ? (
        <Results key={start + end + station} rows={q.data} zone={zone} />
      ) : (
        <Status query={q} empty={q.isSuccess} />
      )}
      <Comparison station={station} zone={zone} today={today} />
    </>
  )
}
export function History() {
  const t = useTranslations(),
    locale = useLocale()
  const [id, setId] = useState(0)
  const { cities, city } = useCity()
  const stations = useApi("stations", { city: city?.slug ?? "" }, !!city)
  const station = stations.data?.find((s) => s.id === id) ?? stations.data?.[0]
  if (!city || !cities.data) return <Status query={cities} empty={cities.isSuccess} />
  return (
    <>
      <div className="pickers">
        <CityPicker
          cities={cities.data}
          city={city}
          change={(slug) => {
            setId(0)
            changeCity(slug)
          }}
        />
        {station && stations.data ? (
          <StationPicker station={station} stations={stations.data} change={setId} />
        ) : (
          <Status query={stations} empty={stations.isSuccess} />
        )}
      </div>
      {station && ["tabigat", "airgradient-aai", "airgradient-arai"].includes(station.source) && (
        <a className="small link" href={`/${locale}/about#sources`}>
          {t(station.source === "tabigat" ? "live.archive" : "live." + station.source)}
        </a>
      )}
      {station && <Range key={city.id} station={station.id} zone={city.timezone} />}
    </>
  )
}
