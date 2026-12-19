import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"
import { routing } from "./routing"
export default getRequestConfig(async ({ requestLocale }) => {
  const value = await requestLocale
  const locale = hasLocale(routing.locales, value) ? value : routing.defaultLocale
  return { locale, timeZone: "UTC", messages: (await import(`../messages/${locale}.json`)).default }
})
