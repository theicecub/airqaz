import type { NextRequest } from "next/server"
import { hasLocale } from "next-intl"
import { routing } from "@/i18n/routing"
export function GET(request: NextRequest) {
  const cookie = request.cookies.get("NEXT_LOCALE")?.value
  const locale = hasLocale(routing.locales, cookie) ? cookie : routing.defaultLocale
  return new Response(null, {
    status: 307,
    headers: {
      Location: "/" + locale + request.nextUrl.search,
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    },
  })
}
