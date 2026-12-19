"use client"
import { useApi } from "@/lib/query"
import { useTranslations, useLocale } from "next-intl"
import { number } from "@/lib/format"
import { Status } from "../shared/Status"
export function Trust() {
  const query = useApi("metrics"),
    t = useTranslations(),
    l = useLocale()
  if (!query.data) return <Status query={query} />
  const m = query.data.find((a) => a.horizon_h === 24) ?? query.data[0]
  return (
    <p className="muted my-4">
      {m
        ? t("home.compare", {
            h: t("common.h", { n: number(l, m.horizon_h) }),
            model: number(l, m.mae, 1),
            base: number(l, m.mae_persistence, 1),
            unit: t("common.unit"),
          })
        : t("home.emptyMetrics")}
    </p>
  )
}
