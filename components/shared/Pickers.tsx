"use client"
import { useLocale, useTranslations } from "next-intl"
import type { City, Latest } from "@/lib/contracts"
import { nameOf } from "@/lib/query"
export function CityPicker({
  cities,
  city,
  change,
}: {
  cities: City[]
  city: City
  change: (slug: string) => void
}) {
  const t = useTranslations(),
    l = useLocale()
  return (
    <select
      aria-label={t("common.city")}
      onChange={(e) => change(e.target.value)}
      value={city.slug}
    >
      {cities.map((c) => (
        <option value={c.slug} key={c.id}>
          {nameOf(c, l)}
        </option>
      ))}
    </select>
  )
}
export function StationPicker({
  stations,
  station,
  change,
}: {
  stations: Latest[]
  station: Latest
  change: (id: number) => void
}) {
  const t = useTranslations(),
    l = useLocale()
  return (
    <select
      aria-label={t("common.station")}
      onChange={(e) => change(Number(e.target.value))}
      value={station.id}
    >
      {stations.map((s) => (
        <option value={s.id} key={s.id}>
          {nameOf(s, l)}
        </option>
      ))}
    </select>
  )
}
