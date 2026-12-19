import Link from "next/link"
import { Brand } from "./Shell"
import { contact, github } from "@/config/site"
import { useLocale, useTranslations } from "next-intl"
export function Footer() {
  const t = useTranslations(),
    l = useLocale()
  return (
    <footer>
      <div className="wrap flex flex-wrap justify-between items-center gap-5 py-8 small">
        <Brand />
        <span className="muted">{t("common.advice")}</span>
        <Link className="link" href={`/${l}/about#sources`}>
          {t("home.sources")}
        </Link>
        <Link className="link" href={github || `/${l}/about#contact`}>
          {t("home.git")}
        </Link>
        <Link className="link" href={contact ? "mailto:" + contact : `/${l}/about#contact`}>
          {t("home.contact")}
        </Link>
      </div>
    </footer>
  )
}
