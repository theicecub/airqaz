"use client"
import { useLocale, useTranslations } from "next-intl"
import { useState, useEffect } from "react"
import { Share2, Wind, TrendingUp, TrendingDown, Check } from "lucide-react"
import { useApi, nameOf } from "@/lib/query"
import { air } from "@/lib/aqi"
import { bestHour, predicted, forecastTime } from "@/lib/forecast"
import { date, stamp, number, HOUR } from "@/lib/format"
import { Category, Reading } from "../shared/Reading"
import { Status } from "../shared/Status"
import type { Latest } from "@/lib/contracts"
import { StationPicker } from "../shared/Pickers"
import { ForecastChart } from "./ForecastChart"
function Advice({ value }: { value: number }) {
  const [group, setGroup] = useState("all")
  const t = useTranslations()
  const groups = ["all", "school", "health", "sports"]
  return (
    <section>
      <h3>{t("forecast.advice")}</h3>
      <div className="groups" role="tablist" aria-label={t("forecast.advice")}>
        {groups.map((key, i) => (
          <button
            key={key}
            role="tab"
            aria-selected={group === key}
            id={"tab-" + key}
            aria-controls="guidance"
            tabIndex={group === key ? 0 : -1}
            onClick={() => setGroup(key)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault()
                const next = groups[(i + (e.key === "ArrowRight" ? 1 : 3)) % 4]
                setGroup(next)
                document.getElementById("tab-" + next)?.focus()
              }
            }}
          >
            {t("forecast.groups." + key)}
          </button>
        ))}
      </div>
      <p role="tabpanel" id="guidance" aria-labelledby={"tab-" + group}>
        {t(`advice.${group}.${air(value).category}`)}
      </p>
      <p className="small muted mt-2">{t("common.advice")}</p>
    </section>
  )
}
export function Panel({
  station,
  stations,
  choose,
  h,
  zone,
}: {
  station: Latest
  stations: Latest[]
  choose: (id: number) => void
  h: number
  zone: string
}) {
  const t = useTranslations(),
    l = useLocale()
  const [copied, setCopied] = useState(""),
    [now, setNow] = useState(Date.now)
  const q = useApi("forecast", { station: station.id })
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(id)
  }, [])
  const f = q.data,
    latest = station.latest
  const age = f ? now - Date.parse(forecastTime(f)) : 0,
    stale = age > 6 * HOUR
  const old = latest && now - Date.parse(latest.ts) > 6 * HOUR
  const best = f && bestHour(f.hours, now)
  const share = async () => {
    const url = new URL(location.href)
    url.searchParams.set("station", String(station.id))
    url.searchParams.set("h", String(h))
    try {
      await navigator.clipboard.writeText(url.href)
      setCopied("ok")
      setTimeout(() => setCopied(""), 2500)
    } catch {
      setCopied(url.href)
    }
  }
  const selected = h === 0 ? latest?.pm25 : f ? predicted(f.hours[h]) : undefined
  return (
    <>
      <section>
        <div className="flex justify-between items-center gap-2">
          <h2 className="sr-only">{nameOf(station, l)}</h2>
          <StationPicker stations={stations} station={station} change={choose} />
          <button
            className="icon"
            onClick={share}
            aria-label={t("forecast.share")}
            title={t("forecast.share")}
          >
            {copied === "ok" ? <Check /> : <Share2 size={20} />}
          </button>
        </div>
        {copied && (
          <div className="small" role="status">
            {copied === "ok" ? (
              t("forecast.copied")
            ) : (
              <label>
                {t("forecast.copyFail")}
                <input
                  className="w-full"
                  value={copied}
                  readOnly
                  onFocus={(e) => e.currentTarget.select()}
                />
              </label>
            )}
          </div>
        )}
        {latest ? (
          <>
            <p className="small muted mt-3">
              {t("forecast.current")} · {date(l, zone, latest.ts, stamp)}
            </p>
            <div className="flex items-center gap-3 my-2">
              <strong className="text-5xl tracking-tight">{number(l, air(latest.pm25).aqi)}</strong>
              <b>{t("common.aqi")}</b>
              <Category value={latest.pm25} />
            </div>
            <p>
              {t("common.pm")} · <Reading value={latest.pm25} />
            </p>
          </>
        ) : (
          <Status empty />
        )}
        {["tabigat", "airgradient-aai", "airgradient-arai"].includes(station.source) && (
          <a href={`/${l}/about#sources`} className="small link">
            {t("live." + station.source)}
          </a>
        )}
        {f && (
          <p className="small muted mt-2">
            {t("retrieved_at" in f ? "live.fetched" : "forecast.updated", {
              minutes: number(l, Math.max(0, Math.floor(age / 60000))),
            })}{" "}
            · {date(l, zone, forecastTime(f), stamp)}
          </p>
        )}
        {(old || stale) && <strong role="alert">{t("forecast.stale")}</strong>}
      </section>
      {f ? (
        <>
          <section>
            {h > 0 && (
              <div className="highlight mb-4">
                <strong>{date(l, zone, f.hours[h].target_ts, stamp)}</strong> ·{" "}
                <Reading value={predicted(f.hours[h])} />
                <div className="mt-1">
                  <Category value={predicted(f.hours[h])} />
                </div>
              </div>
            )}
            <ForecastChart hours={f.hours} zone={zone} h={h} />
          </section>
          {"drivers" in f && !!f.drivers.length && (
            <section>
              <h3>{t("forecast.why")}</h3>
              {f.drivers.map((d) => (
                <div className="driver" key={d.driver_key}>
                  <span>
                    {d.direction === "up" ? (
                      <TrendingUp size={16} aria-label={t("forecast.up")} />
                    ) : (
                      <TrendingDown size={16} aria-label={t("forecast.down")} />
                    )}
                    {t("forecast.drivers." + d.driver_key)}
                  </span>
                  <p className="muted small">{t("forecast.drivers." + d.driver_key + "Text")}</p>
                </div>
              ))}
            </section>
          )}
        </>
      ) : (
        <Status query={q} empty={q.isSuccess} />
      )}
      {selected != null && !(h ? stale : old) && <Advice value={selected} />}
      {best && !stale && (
        <section>
          <div className="highlight">
            <h3 className="flex items-center gap-2">
              <Wind size={20} />
              {t("forecast.vent")}
            </h3>
            <div className="mt-2 font-semibold">
              {date(l, zone, best.target_ts, stamp)}–
              {date(l, zone, Date.parse(best.target_ts) + HOUR)}
            </div>
            <Reading value={predicted(best)} />
            {air(predicted(best)).aqi > 100 && <p className="mt-2">{t("forecast.ventWarn")}</p>}
          </div>
        </section>
      )}
    </>
  )
}
