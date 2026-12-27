"use client"
import MapGL, { type MapRef, Marker, NavigationControl, Source, Layer } from "react-map-gl/maplibre"
import { LngLat, type StyleSpecification } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { useMemo, useState, useEffect, useRef, useLayoutEffect } from "react"
import { useLocale, useTranslations } from "next-intl"
import { air, concentration } from "@/lib/aqi"
import type { Latest, City } from "@/lib/contracts"
import { nameOf } from "@/lib/query"
import { number } from "@/lib/format"
import { interpolate, type Sample } from "@/lib/forecast"
import { categoryIcons } from "../shared/Reading"
import { countryBounds, outsideCountry, restrictCenter } from "@/lib/kazakhstan"
import {
  cityFrame,
  clampCity,
  type Viewbox,
  heatExtent,
  heatOpacity,
  latitude,
} from "@/lib/map-geometry"
type Props = {
  city: City
  stations: Latest[]
  values: Record<number, number>
  selected: number
  choose: (id: number) => void
  heat: boolean
}
function raster(samples: Sample[], extent: NonNullable<ReturnType<typeof heatExtent>>) {
  if (samples.length < 2) return
  const { cx, cy, radius, coordinates } = extent
  const canvas = document.createElement("canvas")
  // Keep category boundaries smooth when the image is enlarged on the map.
  const n = 512
  canvas.width = canvas.height = n
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const styles = getComputedStyle(document.documentElement)
  const colors = new Map<string, string>()
  for (let y = 0; y < n; y++) {
    const dy = 1 - (2 * (y + 0.5)) / n
    const lat = latitude(cy + radius * dy)
    for (let x = 0; x < n; x++) {
      const dx = (2 * (x + 0.5)) / n - 1
      const opacity = heatOpacity(dx, dy)
      if (!opacity) continue
      const pm = interpolate(samples, lat, cx + radius * dx)
      if (pm === null) continue
      const key = air(pm).category
      if (!colors.has(key)) colors.set(key, styles.getPropertyValue("--" + key))
      ctx.fillStyle = colors.get(key)!
      ctx.globalAlpha = opacity
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return { url: canvas.toDataURL(), coordinates }
}
export default function MapView({ city, stations, values, selected, choose, heat }: Props) {
  const t = useTranslations(),
    l = useLocale()
  const [failed, setFailed] = useState(false)
  const [gl, setGl] = useState<boolean>()
  useEffect(() => {
    setGl(Boolean(document.createElement("canvas").getContext("webgl2")))
  }, [])
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<MapRef>(null)
  const [box, setBox] = useState<Viewbox>()
  useLayoutEffect(() => {
    const root = container.current!
    const controls = root.parentElement!.querySelector(".map-controls")!
    const timeline = root.parentElement!.querySelector(".timeline")!
    const measure = () => {
      const rect = root.getBoundingClientRect()
      const top = Math.ceil(controls.getBoundingClientRect().bottom - rect.top) + 10
      const bottom = Math.ceil(rect.bottom - timeline.getBoundingClientRect().top) + 10
      if (rect.width > 0 && rect.height > top + bottom + 32)
        setBox({
          width: rect.width,
          height: rect.height,
          top,
          bottom,
          side: Math.min(48, Math.floor(rect.width * 0.11)),
        })
    }
    const observer = new ResizeObserver(measure)
    for (const e of [root, controls, timeline]) observer.observe(e)
    measure()
    return () => observer.disconnect()
  }, [])
  const area = useMemo(
    () =>
      heatExtent(
        (stations.length ? stations : [city]).map((s) => ({ lat: s.lat, lon: s.lon, value: 0 })),
      )!,
    [city, stations],
  )
  const frame = useMemo(() => (box ? cityFrame(area, box) : undefined), [area, box])
  const active = useRef(frame)
  useLayoutEffect(() => {
    active.current = frame
    if (!frame || !map.current) return
    const { longitude, latitude, zoom, padding } = frame.state
    const view = map.current.getMap()
    view
      .stop()
      .resize()
      .jumpTo({ center: [longitude, latitude], zoom, padding })
  }, [frame, heat])
  const constrain = useMemo(
    () => (point: LngLat, z: number) => {
      const pos = clampCity(active.current!, point.lng, point.lat, z)
      const [lon, lat] = restrictCenter(pos.lon, pos.lat)
      return { center: new LngLat(lon, lat), zoom: pos.zoom }
    },
    [],
  )
  const style = useMemo<StyleSpecification>(
    () => ({
      version: 8,
      sources: {
        boundary: { type: "geojson", data: outsideCountry, tolerance: 0, maxzoom: 16 },
        osm: {
          type: "raster",
          tiles: [
            process.env.NEXT_PUBLIC_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          ],
          tileSize: 256,
          bounds: countryBounds,
          attribution: `<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${t("forecast.osm")}</a>`,
        },
      },
      layers: [
        {
          id: "base",
          type: "raster",
          source: "osm",
          paint: { "raster-saturation": -0.65, "raster-opacity": 0.84 },
        },
        {
          id: "outside",
          type: "fill",
          source: "boundary",
          paint: { "fill-color": "#e0e9f2", "fill-opacity": 1 },
        },
        {
          id: "outline",
          type: "line",
          source: "boundary",
          paint: { "line-color": "#788fa9", "line-width": 1.4 },
        },
      ],
    }),
    [t],
  )
  const layer = useMemo(
    () =>
      heat
        ? raster(
            stations
              .filter((s) => values[s.id] != null)
              .map((s) => ({ ...s, value: values[s.id] })),
            area,
          )
        : undefined,
    [heat, values, stations, area],
  )
  return (
    <div ref={container} className="basemap" role="region" aria-label={t("forecast.map")}>
      {gl && frame && stations.length > 0 && (
        <MapGL
          ref={map}
          initialViewState={frame.state}
          onLoad={(e) => e.target.touchZoomRotate.disableRotation()}
          locale={{
            "Map.Title": t("forecast.map"),
            "Marker.Title": t("common.station"),
            "NavigationControl.ZoomIn": t("mapUi.zoomIn"),
            "NavigationControl.ZoomOut": t("mapUi.zoomOut"),
            "AttributionControl.ToggleAttribution": t("mapUi.attribution"),
          }}
          mapStyle={style}
          onError={() => setFailed(true)}
          onSourceData={(e) => {
            if (e.sourceId === "osm" && e.sourceDataType === "content" && e.isSourceLoaded)
              setFailed(false)
          }}
          dragRotate={false}
          pitchWithRotate={false}
          maxBounds={frame.bounds}
          transformConstrain={constrain}
          renderWorldCopies={false}
          minZoom={frame.state.zoom}
          maxPitch={0}
          maxZoom={18}
          attributionControl={{ compact: true }}
        >
          <NavigationControl showCompass={false} position="top-right" />
          {layer && (
            <Source id="interpolation" type="image" {...layer}>
              <Layer
                beforeId="outside"
                type="raster"
                id="idw"
                paint={{ "raster-opacity": 0.57, "raster-resampling": "linear" }}
              />
            </Source>
          )}
          {stations.map((s) => {
            const pm = values[s.id]
            if (pm == null) return null
            const { category, aqi, color } = air(pm)
            const label = [
              nameOf(s, l),
              number(l, aqi) + " " + t("common.aqi"),
              number(l, concentration(pm), 1) + " " + t("common.unit"),
              t("categories." + category),
            ].join(" · ")
            const Icon = categoryIcons[category]
            return (
              <Marker
                key={s.id}
                ref={(marker) => {
                  // Set both attributes before addTo so MapLibre leaves the native
                  // button as the only named interactive element for this station.
                  const el = marker?.getElement()
                  el?.setAttribute("role", "presentation")
                  el?.setAttribute("aria-label", "")
                  el?.removeAttribute("tabindex")
                }}
                latitude={s.lat}
                longitude={s.lon}
                style={{ zIndex: selected === s.id ? 3 : 1 }}
              >
                <button
                  className={`pin ${category}`}
                  aria-pressed={selected === s.id}
                  title={label}
                  aria-label={label}
                  onClick={() => choose(s.id)}
                  style={{ backgroundColor: color }}
                >
                  {number(l, aqi)}
                  <Icon size={15} />
                </button>
              </Marker>
            )
          })}
        </MapGL>
      )}
      {(failed || gl === false) && (
        <p className="map-error card small" role="status">
          {t(gl ? "mapUi.noTiles" : "forecast.tileError")}
        </p>
      )}
    </div>
  )
}
