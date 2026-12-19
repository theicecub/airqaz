import "../globals.css"
import { inter } from "../font"
import { NextIntlClientProvider, hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"
import { demo } from "@/config/site"
import { Shell } from "@/components/shared/Shell"
import { Info } from "lucide-react"
const init = `(()=>{const root=document.documentElement;const system=matchMedia('(prefers-color-scheme:dark)');function apply(){let mode;try{mode=localStorage.getItem('theme')}catch{}root.dataset.theme=mode||(system.matches?'dark':'light')}apply();system.addEventListener('change',apply)})()`
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations("nav")
  return (
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body className={demo ? "demo" : ""}>
        {demo && (
          <div className="banner">
            <Info size={16} />
            {t("demo")}
          </div>
        )}
        <NextIntlClientProvider>
          <Shell>{children}</Shell>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
