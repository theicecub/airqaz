"use client"
import { MapPin, Sunrise, Wind } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { useApi, nameOf } from "@/lib/query"
import { useCity } from "../shared/CityNavigation"
import { date, HOUR, localDay, localHour, number } from "@/lib/format"
import { air, concentration } from "@/lib/aqi"
import { Status } from "../shared/Status"
import { Reading, Category } from "../shared/Reading"
import { useEffect, useRef } from "react"
import { predicted, forecastTime } from "@/lib/forecast"
import type { PredictionPoint } from "@/lib/contracts"
function Trend({ hours }: { hours: PredictionPoint[] }) {
  const t = useTranslations(),
    l = useLocale()
  const values = hours.map(predicted),
    max = Math.max(...values),
    min = Math.min(...values)
  const y = (v: number) => 59 - (49 * (v - min)) / Math.max(max - min, 1)
  const line = values.map((v, i) => `${i ? "L" : "M"}${i * 7} ${y(v)}`).join(" ")
  return (
    <div className="trend">
      <span className="sr-only" id="trend">
        {t("home.summary", {
          min: number(l, min, 1),
          max: number(l, max, 1),
          unit: t("common.unit"),
        })}
      </span>
      <svg
        viewBox="-5 0 346 74"
        width="100%"
        role="img"
        aria-label={t("home.trend")}
        aria-describedby="trend"
      >
        <defs>
          <linearGradient id="trend-fill" x2="0" y2="1">
            <stop stopColor="#2a95fa" stopOpacity=".28" />
            <stop offset="1" stopColor="#2a95fa" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[0, 12, 24, 36, 48].map((i) => (
          <path key={i} stroke="var(--line)" strokeDasharray="3 4" d={`M${i * 7} 6V74`} />
        ))}
        <path d={line + " L336 74 H0Z"} fill="url(#trend-fill)" />
        <path
          d={line}
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <circle
          cy={y(values[0])}
          r="4.5"
          fill="var(--accent)"
          stroke="var(--surface)"
          strokeWidth="2"
        />
      </svg>
      <div className="flex justify-between muted">
        {[0, 12, 24, 36, 48].map((h) => (
          <span key={h}>{h ? "+" + t("common.h", { n: number(l, h) }) : t("common.now")}</span>
        ))}
      </div>
    </div>
  )
}
export function Widget() {
  const t = useTranslations(),
    l = useLocale()
  const { cities, city } = useCity()
  const stations = useApi("stations", { city: city?.slug ?? "" }, !!city)
  const station = stations.data?.find((s) => s.latest)
  const prediction = useApi("forecast", { station: station?.id ?? 0 }, !!station)
  const ref = useRef<HTMLDivElement>(null)
  const current = station?.latest
  const color = current ? air(current.pm25).color : undefined
  useEffect(() => {
    if (color) ref.current?.closest("section")?.style.setProperty("--haze", color)
  }, [color])
  if (!city || !station || !current) {
    const q = !city ? cities : stations
    return (
      <div className="widget card">
        <Status query={q} empty={q.isSuccess} />
      </div>
    )
  }
  const zone = city.timezone
  const day = localDay(zone, Date.now() + 24 * HOUR)
  const morning = prediction.data?.hours.find(
    (p) => localDay(zone, p.target_ts) === day && localHour(zone, p.target_ts) === 8,
  )
  const { aqi, category } = air(current.pm25)
  const stale = Date.now() - Date.parse(current.ts) > 6 * HOUR
  return (
    <div className="widget card tnum" ref={ref}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2">
          <MapPin color="var(--accent)" size={20} />
          {nameOf(city, l)}
        </h2>
        <span className="small muted">
          {stale ? t("forecast.stale") : t("common.now")} · {date(l, zone, current.ts)}
        </span>
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="flex items-baseline gap-2">
          <strong className="score">{number(l, aqi)}</strong>
          <b className="muted">{t("common.aqi")}</b>
        </div>
        <Category value={current.pm25} />
      </div>
      <div className="muted small mt-2">
        {t("common.pm")} ·{" "}
        <b>
          {number(l, concentration(current.pm25), 1)} {t("common.unit")}
        </b>{" "}
        · {nameOf(station, l)}
      </div>
      {prediction.data && Date.now() - Date.parse(forecastTime(prediction.data)) > 6 * HOUR ? (
        <p className="my-6" role="alert">
          {t("forecast.stale")}
        </p>
      ) : prediction.data ? (
        <>
          <Trend hours={prediction.data.hours} />
          {"retrieved_at" in prediction.data && (
            <div className="muted small mb-2">{t("live.resolution")}</div>
          )}
          <div className="tomorrow">
            <div className="flex gap-2 items-center">
              <Sunrise color="var(--accent)" size={19} />
              {t("home.tomorrow")}
            </div>
            {morning ? <Reading value={predicted(morning)} /> : t("common.none")}
          </div>
        </>
      ) : (
        <Status query={prediction} empty={prediction.isSuccess} />
      )}
      {!stale && (
        <div className="advisory">
          <Wind size={19} />
          {t("short." + category)}
        </div>
      )}
    </div>
  )
}
