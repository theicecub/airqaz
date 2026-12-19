"use client"
import { useTranslations } from "next-intl"
export function Status({
  query,
  empty,
}: {
  query?: { isError: boolean; fetchStatus: string; refetch: () => unknown }
  empty?: boolean
}) {
  const t = useTranslations("common")
  if (query?.fetchStatus === "paused")
    return (
      <p role="status" className="p-5">
        {t("offline")}
      </p>
    )
  if (query?.isError)
    return (
      <div className="p-5" role="alert">
        {t("error")}{" "}
        <button className="link" onClick={() => query.refetch()}>
          {t("retry")}
        </button>
      </div>
    )
  if (empty)
    return (
      <p className="muted p-5" role="status">
        {t("empty")}
      </p>
    )
  return (
    <div className="p-5 space-y-3 animate-pulse" role="status">
      <span className="sr-only">{t("loading")}</span>
      {[80, 55, 65].map((width) => (
        <div
          key={width}
          style={{ width: width + "%", background: "var(--line)" }}
          className="h-4 rounded-lg"
        />
      ))}
    </div>
  )
}
