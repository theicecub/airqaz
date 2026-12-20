import { setRequestLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import { CityLink, HomeCity } from "@/components/shared/CityNavigation"
import { Suspense } from "react"
import { Status } from "@/components/shared/Status"
import {
  Antenna,
  ChartSpline,
  Lightbulb,
  MapPinned,
  ChartNoAxesCombined,
  UsersRound,
  Wind,
  CalendarDays,
  Plus,
  MapPin,
  CircleHelp,
} from "lucide-react"
import { TODO_SOURCE } from "@/config/sources"
import { demo } from "@/config/site"
import { pageMetadata, type PageProps } from "@/lib/seo"
import { Widget } from "@/components/landing/Widget"
import { Skyline } from "@/components/landing/Skyline"
import { Trust } from "@/components/landing/Trust"
import { Footer } from "@/components/shared/Footer"
import "./home.css"
export const generateMetadata = pageMetadata()
const steps = [
  ["collect", Antenna],
  ["predict", ChartSpline],
  ["advise", Lightbulb],
] as const
const features = [
  ["map", MapPinned],
  ["chart", ChartNoAxesCombined],
  ["groups", UsersRound],
  ["why", Wind],
  ["history", CalendarDays],
] as const
export default async function Home({ params }: PageProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("home"),
    nav = await getTranslations("nav")
  const stats = Object.entries(TODO_SOURCE).filter(([, item]) => item.value && item.url)
  return (
    <>
      <main id="main" className="landing">
        <section className="hero">
          <div className="wrap hero-inner">
            <div className="intro">
              <Skyline />
              <div className="place">
                <MapPin size={17} />
                <Suspense>
                  <HomeCity />
                </Suspense>
                <span>{t("city")}</span>
              </div>
              <h1>
                {t("title")} <span>{t("accent")}</span>
              </h1>
              <p>{t("sub")}</p>
              <div className="actions">
                <CityLink prefetch={false} className="btn primary" href={`/${locale}/forecast`}>
                  {nav("open")}
                </CityLink>
                <a className="btn" href="#how">
                  <CircleHelp size={18} />
                  {t("how")}
                </a>
              </div>
            </div>
            <Suspense
              fallback={
                <div className="widget card">
                  <Status />
                </div>
              }
            >
              <Widget />
            </Suspense>
          </div>
        </section>
        {stats.length > 0 && (
          <section className="wrap block-section">
            <h2>{t("problem")}</h2>
            <div className="steps">
              {stats.map(([key, item]) => (
                <a className="card p-6" href={item.url} key={key}>
                  {t(key)} <b>{item.value}</b>
                </a>
              ))}
            </div>
          </section>
        )}
        <section id="how" className="block-section">
          <div className="wrap">
            <h2>{t("how")}</h2>
            <div className="steps">
              {steps.map(([k, Icon]) => (
                <article key={k}>
                  <span className="step-icon">
                    <Icon size={29} strokeWidth={1.8} />
                  </span>
                  <h3>{t(k)}</h3>
                  <p className="muted">{t(k + "Text")}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="wrap block-section info-grid">
          <div>
            <h2>{t("features")}</h2>
            <ul>
              {features.map(([k, Icon]) => (
                <li key={k}>
                  <Icon size={21} />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <div className="card trust">
            <h2>{t("trust")}</h2>
            <Trust />
            <Link href={`/${locale}/methodology`} className="btn">
              {nav("methodology")}
            </Link>
          </div>
        </section>
        <section className="faq block-section">
          <div className="wrap">
            <h2>{t("faq")}</h2>
            {[1, 2, 3, 4].map((i) => (
              <details key={i}>
                <summary>
                  {t("q" + i)}
                  <Plus size={19} />
                </summary>
                <p className="muted">{t(i === 3 ? (demo ? "demoSource" : "dbSource") : "a" + i)}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
