import { Smile, Meh, Frown, TriangleAlert, OctagonAlert, ShieldAlert } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { air, concentration } from "@/lib/aqi"
import { number } from "@/lib/format"
export const categoryIcons = {
  good: Smile,
  moderate: Meh,
  sensitive: Frown,
  unhealthy: TriangleAlert,
  very: OctagonAlert,
  hazardous: ShieldAlert,
}
export function Category({ value }: { value: number }) {
  const t = useTranslations("categories")
  const { color, category } = air(value)
  const Icon = categoryIcons[category]
  return (
    <span
      className="category"
      style={{ background: `color-mix(in srgb,${color} 22%,var(--surface))` }}
    >
      <Icon size={18} style={{ color: `color-mix(in srgb,${color} 57%,var(--text))` }} />
      {t(category)}
    </span>
  )
}
export function Reading({ value }: { value: number }) {
  const t = useTranslations("common"),
    l = useLocale()
  return (
    <span className="tnum">
      {number(l, concentration(value), 1)} {t("unit")} · {number(l, air(value).aqi)} {t("aqi")}
    </span>
  )
}
