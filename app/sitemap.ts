import { baseUrl, routes } from "@/config/site"
import { routing } from "@/i18n/routing"
export default function sitemap() {
  return routing.locales.flatMap((l) =>
    ["", ...routes].map((page) => ({ url: baseUrl + "/" + l + (page ? "/" + page : "") })),
  )
}
