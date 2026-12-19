"use client"
import { useTranslations, useLocale } from "next-intl"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { useApi } from "@/lib/query"
import { number, date } from "@/lib/format"
import { Status } from "../shared/Status"
export function Metrics() {
  const t = useTranslations(),
    l = useLocale(),
    q = useApi("metrics")
  if (!q.data) return <Status query={q} />
  const m = q.data[0]
  if (!m) return <div className="highlight-box">{t("home.emptyMetrics")}</div>
  const format = (v: number) => number(l, v, 2)
  const h = (v: number) => t("common.h", { n: number(l, v) })
  return (
    <figure className="mt-6" aria-describedby="metrics-summary">
      <figcaption>
        {m.model_version} · {date(l, "UTC", m.evaluated_at, { dateStyle: "medium" })} ·{" "}
        {t("common.unit")}
      </figcaption>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={q.data}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="horizon_h" tickFormatter={h} tick={{ fill: "var(--sub)" }} />
            <YAxis
              width={42}
              tickFormatter={(v) => number(l, v, 1)}
              tick={{ fill: "var(--sub)" }}
            />
            <Tooltip
              formatter={(v) => format(Number(v))}
              labelFormatter={(v) => h(Number(v))}
              contentStyle={{ background: "var(--surface)" }}
            />
            <Bar
              dataKey="mae"
              name={t("method.mae")}
              fill="var(--accent)"
              isAnimationActive={false}
            />
            <Bar dataKey="rmse" name={t("method.rmse")} fill="#9972be" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p id="metrics-summary">
        {t("method.summary", {
          h: h(m.horizon_h),
          mae: format(m.mae),
          rmse: format(m.rmse),
          unit: t("common.unit"),
        })}
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {["forecast.time", "method.mae", "method.rmse", "method.baseline", "method.f1"].map(
                (k) => (
                  <th key={k}>{t(k)}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {q.data.map((row) => (
              <tr key={row.horizon_h}>
                <td>{h(row.horizon_h)}</td>
                <td>{format(row.mae)}</td>
                <td>{format(row.rmse)}</td>
                <td>{format(row.mae_persistence)}</td>
                <td>{row.event_f1 === null ? t("common.none") : format(row.event_f1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
