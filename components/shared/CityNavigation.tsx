"use client"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, type ComponentProps } from "react"
import { defaultCity } from "@/config/site"
import { useApi } from "@/lib/query"
import { CityPicker } from "./Pickers"

export function useCity() {
  const query = useSearchParams()
  const slug = query.get("city") || defaultCity
  const cities = useApi("cities")
  const city =
    cities.data?.find((c) => c.slug === slug) ??
    cities.data?.find((c) => c.slug === defaultCity) ??
    cities.data?.[0]
  return { cities, city }
}
export function changeCity(slug: string) {
  const url = new URL(location.href)
  if (slug === defaultCity) url.searchParams.delete("city")
  else url.searchParams.set("city", slug)
  url.searchParams.delete("station")
  window.history.replaceState(null, "", url)
}
export function HomeCity() {
  const { cities, city } = useCity()
  return city && cities.data ? (
    <CityPicker cities={cities.data} city={city} change={changeCity} />
  ) : null
}
type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string }
function ActiveCityLink({ href, ...props }: Props) {
  const slug = useSearchParams().get("city")
  const query = slug && slug !== defaultCity ? "?city=" + encodeURIComponent(slug) : ""
  return <Link {...props} href={href + query} />
}
export function CityLink(props: Props) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <ActiveCityLink {...props} />
    </Suspense>
  )
}
