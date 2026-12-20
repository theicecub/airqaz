"use client"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { useState, useRef, useMemo } from "react"
import dynamic from "next/dynamic"
import { Clock3, Layers, MapPin } from "lucide-react"
import { Status } from "../shared/Status"
import { CityPicker } from "../shared/Pickers"
import { useApi } from "@/lib/query"
import { date, number, stamp } from "@/lib/format"
import { horizons, predicted } from "@/lib/forecast"
import { defaultCity } from "@/config/site"
import { useCity } from "../shared/CityNavigation"
import { Panel } from "./Panel"
import { Reading } from "../shared/Reading"
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <Status /> })
export function Dashboard() {
  const t = useTranslations(),
    l = useLocale()
  const search = useSearchParams()
  const [heat, setHeat] = useState(false)
  const [height, setHeight] = useState(31)
  const drag = useRef<{ y: number; height: number } | null>(null)
  const { cities, city } = useCity()
  const slug = city?.slug ?? defaultCity
  const h = Number(search.get("h"))
  const index = Math.max(0, horizons.indexOf(h))
  const hour = horizons[index]
  const stations = useApi("stations", { city: slug }, !!city)
  const station =
    stations.data?.find((s) => s.id === Number(search.get("station"))) ??
    stations.data?.find((s) => s.latest) ??
    stations.data?.[0]
  const grid = useApi("forecast/grid", { city: slug, h: hour }, !!city && hour > 0)
  function update(id: number, offset: number, city = slug) {
    const query = new URLSearchParams()
    if (city !== defaultCity) query.set("city", city)
    if (id) query.set("station", String(id))
    query.set("h", String(offset))
    window.history.replaceState(null, "", "?" + query)
  }
  const choose = (id: number) => update(id, hour)
  const values = useMemo(() => {
    const values: Record<number, number> = {}
    if (hour === 0)
      stations.data?.forEach((s) => {
        if (s.latest) values[s.id] = s.latest.pm25
      })
    else
      grid.data?.forEach((p) => {
        values[p.station_id] = predicted(p)
      })
    return values
  }, [hour, stations.data, grid.data])
  const ts =
    hour === 0
      ? station?.latest?.ts
      : grid.data?.find((p) => p.station_id === station?.id)?.target_ts
  const time = ts && city ? date(l, city.timezone, ts, stamp) : ""
  if (!city || !cities.data) return <Status query={cities} empty={cities.isSuccess} />
  return (
    <div
      className="dashboard"
      style={{ "--sheet": height === 31 ? "var(--rest,31%)" : height + "%" } as React.CSSProperties}
    >
      <section className="map-pane">
        <MapView
          key={slug}
          city={city}
          stations={stations.data ?? []}
          values={values}
          selected={station?.id ?? 0}
          choose={choose}
          heat={heat}
        />
        <div className="map-controls">
          <CityPicker cities={cities.data} city={city} change={(slug) => update(0, hour, slug)} />
          <div className="switch card">
            <button aria-pressed={!heat} onClick={() => setHeat(false)}>
              <MapPin size={16} />
              {t("forecast.markers")}
            </button>
            <button aria-pressed={heat} onClick={() => setHeat(true)}>
              <Layers size={16} />
              {t("forecast.heat")}
            </button>
          </div>
        </div>
        <div className="timeline card">
          {hour > 0 && !grid.data?.length && <Status query={grid} empty={grid.isSuccess} />}
          {(heat || (hour > 0 && grid.data?.some((p) => "pm25" in p))) && (
            <p className="small muted">
              {t(
                hour > 0 && grid.data?.some((p) => "pm25" in p)
                  ? "live.resolution"
                  : "forecast.est",
              )}
            </p>
          )}
          <div aria-live="polite" className="moment">
            <b className="flex items-center gap-2">
              <Clock3 size={17} />
              {time || t("common.none")}
            </b>
            {station && values[station.id] != null && <Reading value={values[station.id]} />}
          </div>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={index}
            aria-label={t("forecast.time")}
            aria-valuetext={
              (hour ? "+" + t("common.h", { n: number(l, hour) }) : t("common.now")) + " " + time
            }
            onChange={(e) => update(station?.id ?? 0, horizons[Number(e.target.value)])}
          />
          <div className="ticks">
            {horizons.map((x) => (
              <button key={x} aria-pressed={x === hour} onClick={() => update(station?.id ?? 0, x)}>
                {x ? "+" + t("common.h", { n: number(l, x) }) : t("common.now")}
              </button>
            ))}
          </div>
        </div>
      </section>
      <aside className="panel">
        <button
          className="handle"
          aria-label={t("forecast.panel")}
          aria-expanded={height > 50}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") setHeight(88)
            if (e.key === "ArrowDown") setHeight(33)
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            const panel = e.currentTarget.parentElement!
            drag.current = {
              y: e.clientY,
              height: (panel.clientHeight * 100) / panel.parentElement!.clientHeight,
            }
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              const d = drag.current
              setHeight(
                Math.max(
                  22,
                  Math.min(
                    95,
                    d.height +
                      ((d.y - e.clientY) * 100) /
                        (e.currentTarget.closest(".dashboard")?.clientHeight || window.innerHeight),
                  ),
                ),
              )
            }
          }}
          onPointerUp={(e) => {
            if (drag.current && Math.abs(e.clientY - drag.current.y) < 4)
              setHeight(height > 50 ? 31 : 88)
            drag.current = null
          }}
          onPointerCancel={() => (drag.current = null)}
          onClick={(e) => {
            if (!e.detail) setHeight(height > 50 ? 31 : 88)
          }}
        >
          <span />
        </button>
        <div className="panel-content" key={station?.id}>
          {station && stations.data ? (
            <Panel
              station={station}
              stations={stations.data}
              choose={choose}
              h={hour}
              zone={city.timezone}
            />
          ) : (
            <Status query={stations} empty={stations.isSuccess} />
          )}
        </div>
      </aside>
    </div>
  )
}
