import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"
import { routing } from "./routing"
import { live } from "@/config/site"
import type catalog from "@/messages/en.json"

function forProvider(messages: typeof catalog) {
  if (!live) return messages
  const { live: copy } = messages
  // Do not serialize simulation-only text into the live page's client payload.
  const { nav, home, method, forecast } = messages
  const without = (group: Record<string, string>, key: string) =>
    Object.fromEntries(Object.entries(group).filter(([k]) => k !== key))
  return {
    ...messages,
    nav: without(nav, "demo"),
    home: {
      ...without(home, "demoSource"),
      collectText: copy.collectText,
      predictText: copy.predictText,
      chart: copy.chart,
      why: copy.why,
      a2: copy.a2,
      dbSource: copy.dbSource,
    },
    method: {
      ...without(method, "plan"),
      sources: copy.sources,
      modelText: copy.modelText,
      evalText: copy.evalText,
    },
    forecast: { ...forecast, current: copy.current },
  }
}
export default getRequestConfig(async ({ requestLocale }) => {
  const value = await requestLocale
  const locale = hasLocale(routing.locales, value) ? value : routing.defaultLocale
  const messages: typeof catalog = (await import(`../messages/${locale}.json`)).default
  return { locale, timeZone: "UTC", messages: forProvider(messages) }
})
