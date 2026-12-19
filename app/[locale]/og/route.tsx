import { ImageResponse } from "next/og"
import { APP_NAME } from "@/config/site"
import { getTranslations } from "next-intl/server"
import type { PageProps } from "@/lib/seo"
export async function GET(_: Request, { params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "common" })
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        paddingLeft: 110,
        background: "linear-gradient(125deg,#eef8ff,#9cd3ff)",
        color: "#0a2850",
      }}
    >
      <div style={{ fontSize: 134, fontWeight: 700 }}>{APP_NAME}</div>
      <div style={{ fontSize: 60, color: "#0b6bcb" }}>
        {[t("pm"), t("aqi"), t("h", { n: 48 })].join(" · ")}
      </div>
      <svg width="980" height="145" viewBox="0 0 980 145">
        <path
          d="M0 110 Q130 0 240 72 T480 68 T720 100 T980 40"
          stroke="#0b6bcb"
          strokeWidth="10"
          fill="none"
        />
      </svg>
    </div>,
    { width: 1200, height: 630 },
  )
}
