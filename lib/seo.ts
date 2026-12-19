import { getTranslations } from "next-intl/server"
import { APP_NAME, baseUrl, routes } from "@/config/site"
import { routing } from "@/i18n/routing"
import type { Metadata } from "next"
export type PageProps = { params: Promise<{ locale: string }> }
export function pageMetadata(page?: (typeof routes)[number]) {
  return async ({ params }: PageProps): Promise<Metadata> => {
    const { locale } = await params
    const t = await getTranslations({ locale })
    const url = (l: string) => baseUrl + "/" + l + (page ? "/" + page : "")
    const title = (page ? t("nav." + page) : t("seo.home")) + " · " + APP_NAME
    const description = t("seo.description")
    return {
      title,
      description,
      metadataBase: new URL(baseUrl),
      alternates: {
        canonical: url(locale),
        languages: Object.fromEntries(routing.locales.map((l) => [l, url(l)])),
      },
      openGraph: {
        title,
        description,
        locale,
        url: url(locale),
        images: [{ url: baseUrl + "/" + locale + "/og", width: 1200, height: 630 }],
      },
    }
  }
}
