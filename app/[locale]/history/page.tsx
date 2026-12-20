import { getTranslations, setRequestLocale } from "next-intl/server"
import { pageMetadata, type PageProps } from "@/lib/seo"
import { History } from "@/components/history/History"
import { Footer } from "@/components/shared/Footer"
import "./history.css"
import { Suspense } from "react"
import { Status } from "@/components/shared/Status"
export const generateMetadata = pageMetadata("history")
export default async function Page({ params }: PageProps) {
  setRequestLocale((await params).locale)
  const t = await getTranslations()
  return (
    <>
      <main className="wrap history" id="main">
        <h1>{t("history.title")}</h1>
        <Suspense fallback={<Status />}>
          <History />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
