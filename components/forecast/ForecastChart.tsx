"use client"
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts"
import { useLocale, useTranslations } from "next-intl"
import { air } from "@/lib/aqi"
import { predicted } from "@/lib/forecast"
import type { PredictionPoint } from "@/lib/contracts"
import { date, stamp, number } from "@/lib/format"
import { Reading } from "../shared/Reading"
export function ForecastChart({
  hours,
  h,
  zone,
}: {
  hours: PredictionPoint[]
  h: number
  zone: string
}) {
  const t = useTranslations(),
    l = useLocale()
  const banded = "p10" in hours[0]
  const data = hours.map((p) => ({
    ...p,
    estimate: predicted(p),
    band: "p10" in p ? [p.p10, p.p90] : undefined,
  }))
  const values = hours.map(predicted)
  return (
    <figure aria-describedby="forecast-summary">
      <figcaption>
        <h3>{t("forecast.chart")}</h3>
        <div className="muted small mt-1 flex flex-wrap items-center gap-2">
          <span>
            {t("common.pm")} · {t("common.unit")}
          </span>
          {banded ? (
            <>
              <span className="band-key" />
              {t("forecast.band")}
            </>
          ) : (
            <span>{t("live.resolution")}</span>
          )}
        </div>
      </figcaption>
      <p id="forecast-summary" className="sr-only">
        {t("home.summary", {
          min: number(l, Math.min(...values), 1),
          max: number(l, Math.max(...values), 1),
          unit: t("common.unit"),
        })}
      </p>
      <div className="h-48 mt-4">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={data} margin={{ left: 0, right: 16, top: 10, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
            <XAxis
              dataKey="horizon_h"
              interval={0}
              ticks={[0, 12, 24, 36, 48]}
              tickFormatter={(v) => (v ? "+" + number(l, v) : t("common.now"))}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--sub)" }}
            />
            <YAxis
              width={34}
              tickFormatter={(v) => number(l, v)}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "var(--sub)" }}
            />
            {banded && (
              <Area
                dataKey="band"
                fill="var(--accent)"
                fillOpacity={0.16}
                stroke="none"
                isAnimationActive={false}
              />
            )}
            <Line
              dataKey="estimate"
              type="monotone"
              stroke="var(--accent)"
              dot={false}
              strokeWidth={2.6}
              isAnimationActive={false}
            />
            <ReferenceLine x={0} stroke="var(--text)" strokeDasharray="4 3" />
            {h > 0 && <ReferenceLine x={h} stroke="var(--accent)" />}
            <Tooltip
              content={({ active, label }) => {
                const p = hours[Number(label)]
                return active && p ? (
                  <div className="card p-3 small">
                    <strong>{date(l, zone, p.target_ts, stamp)}</strong>
                    <p>
                      <Reading value={predicted(p)} />
                    </p>
                    {"p10" in p && (
                      <p>
                        {t("forecast.band")} · {number(l, p.p10, 1)}–{number(l, p.p90, 1)}{" "}
                        {t("common.unit")}
                      </p>
                    )}
                  </div>
                ) : null
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="strip">
        {hours.map((p) => (
          <span
            key={p.horizon_h}
            style={{ background: air(predicted(p)).color }}
            title={
              date(l, zone, p.target_ts, stamp) +
              " · " +
              t("categories." + air(predicted(p)).category)
            }
          />
        ))}
      </div>
    </figure>
  )
}
