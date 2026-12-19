import { getTranslations, setRequestLocale } from "next-intl/server"
import { pageMetadata, type PageProps } from "@/lib/seo"
import { History } from "@/components/history/History"
import { Footer } from "@/components/shared/Footer"
import "./history.css"
export const generateMetadata = pageMetadata("history")
export default async function Page({ params }: PageProps) {
  setRequestLocale((await params).locale)
  const t = await getTranslations()
  return (
    <>
      <main className="wrap history" id="main">
        <h1>{t("history.title")}</h1>
        <History />
      </main>
      <Footer />
    </>
  )
}
