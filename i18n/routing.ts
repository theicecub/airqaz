import { defineRouting } from "next-intl/routing"
export const routing = defineRouting({
  locales: ["kk", "ru", "en"],
  defaultLocale: "kk",
  localePrefix: "always",
  localeCookie: { maxAge: 31536000, sameSite: "lax" },
})
export type Locale = (typeof routing.locales)[number]
