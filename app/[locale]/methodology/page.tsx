import { getTranslations, setRequestLocale } from "next-intl/server"
import Link from "next/link"
import { pageMetadata, type PageProps } from "@/lib/seo"
import { demo } from "@/config/site"
import { breakpoints } from "@/config/aqi"
import { number } from "@/lib/format"
import { Category } from "@/components/shared/Reading"
import { Footer } from "@/components/shared/Footer"
import { Metrics } from "@/components/methodology/Metrics"
import "../article.css"
export const generateMetadata = pageMetadata("methodology")
// REVIEW_KK: confirm local terminology for boundary-layer height, ШРК and АЛИ.
export default async function Methodology({ params }: PageProps) {
  const { locale: l } = await params
  setRequestLocale(l)
  const t = await getTranslations()
  return (
    <>
      <main id="main" className="wrap article">
        <h1>{t("method.title")}</h1>
        <p className="lead">{t("method.intro")}</p>
        {demo && <div className="highlight-box">{t("method.plan")}</div>}
        <section>
          <h2>{t("home.sources")}</h2>
          <p>{t("method.sources")}</p>
          <Link className="link" href={`/${l}/about#sources`}>
            {t("about.sources")}
          </Link>
        </section>
        {["features", "model", "eval", "limit"].map((k) => (
          <section key={k}>
            <h2>{t("method." + k)}</h2>
            <p>{t("method." + (k === "features" ? "inputs" : k + "Text"))}</p>
            {k === "eval" && <Metrics />}
          </section>
        ))}
        <section>
          <h2>{t("method.scale")}</h2>
          <p>{t("method.scaleText")}</p>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>{t("method.category")}</th>
                  <th>
                    {t("common.pm")} · {t("common.unit")}
                  </th>
                  <th>{t("common.aqi")}</th>
                </tr>
              </thead>
              <tbody>
                {breakpoints.map((b) => (
                  <tr key={b.category}>
                    <td>
                      <Category value={b.min} />
                    </td>
                    <td>
                      {number(l, b.min, 1)}
                      {b.hi === 500 ? "+" : "–" + number(l, b.max, 1)}
                    </td>
                    <td>
                      {number(l, b.lo)}–{number(l, b.hi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-5 mt-5">
            <a
              className="link"
              href="https://document.airnow.gov/technical-assistance-document-for-the-reporting-of-daily-air-quailty.pdf"
            >
              {t("method.epa")}
            </a>
            <a
              className="link"
              href="https://www.airnow.gov/sites/default/files/2023-03/air-quality-guide-for-particle-pollution_0.pdf"
            >
              {t("method.guide")}
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
