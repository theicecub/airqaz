import { getTranslations, setRequestLocale } from "next-intl/server"
import { pageMetadata, type PageProps } from "@/lib/seo"
import { demo, live, APP_NAME, contact, github } from "@/config/site"
import { Footer } from "@/components/shared/Footer"
import "../article.css"
export const generateMetadata = pageMetadata("about")
export default async function About({ params }: PageProps) {
  setRequestLocale((await params).locale)
  const t = await getTranslations()
  return (
    <>
      <main className="wrap article" id="main">
        <h1>{t("nav.about")}</h1>
        <p className="lead">{t("about.intro", { name: APP_NAME })}</p>
        <section id="sources">
          <h2>{t("about.sources")}</h2>
          <p>{t(demo ? "home.demoSource" : "home.dbSource")}</p>
          <ul className="list-disc pl-6 space-y-2">
            {live ? (
              <>
                <li>
                  <a className="link" href="https://tabigat.gov.kz/">
                    {t("live.tabigat")}
                  </a>
                </li>
                <li>
                  <a className="link" href="https://www.airgradient.com/air-quality-api">
                    {t("live.ag")}
                  </a>{" "}
                  ·{" "}
                  <a className="link" href="https://creativecommons.org/licenses/by-sa/4.0/">
                    {t("live.sharealike")}
                  </a>
                </li>
                <li>
                  <a className="link" href="https://github.com/qazybekb/AirDatakz-OpenData">
                    {t("live.archiveCredit")}
                  </a>{" "}
                  ·{" "}
                  <a className="link" href="https://creativecommons.org/licenses/by-nc/4.0/">
                    {t("live.licence")}
                  </a>
                </li>
                <li>
                  <a className="link" href="https://open-meteo.com/en/docs/air-quality-api">
                    {t("live.cams")}
                  </a>
                </li>
                <li>{t("live.license")}</li>
              </>
            ) : (
              <>
                <li>
                  {t("about.stations")} · {t("home.pending")}
                </li>
                <li>
                  {t("about.weather")} · {t("home.pending")}
                </li>
              </>
            )}
            <li>
              <a className="link" href="https://www.openstreetmap.org/copyright">
                {t("about.osm")}
              </a>
            </li>
            <li>
              <a className="link" href="https://www.naturalearthdata.com/about/terms-of-use/">
                {t("about.boundary")}
              </a>
            </li>
          </ul>
        </section>
        <section>
          <h2>{t("about.privacy")}</h2>
          <p>{t("about.privacyText")}</p>
        </section>
        <section id="contact">
          <h2>{t("home.contact")}</h2>
          <p>
            {contact ? (
              <a className="link" href={"mailto:" + contact}>
                {contact}
              </a>
            ) : (
              t("home.pending")
            )}
          </p>
          {github ? (
            <a href={github} className="link">
              {t("home.git")}
            </a>
          ) : (
            <p>
              {t("home.git")} · {t("home.pending")}
            </p>
          )}
        </section>
      </main>
      <Footer />
    </>
  )
}
