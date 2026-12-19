import { Suspense } from "react"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Dashboard } from "@/components/forecast/Dashboard"
import { Status } from "@/components/shared/Status"
import { pageMetadata, type PageProps } from "@/lib/seo"
import "./forecast.css"
export const generateMetadata = pageMetadata("forecast")
export default async function Page({ params }: PageProps) {
  setRequestLocale((await params).locale)
  const t = await getTranslations()
  return (
    <main id="main">
      <h1 className="sr-only">{t("forecast.title")}</h1>
      <Suspense fallback={<Status />}>
        <Dashboard />
      </Suspense>
    </main>
  )
}
