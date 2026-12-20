"use client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useLocale, useTranslations } from "next-intl"
import { usePathname } from "next/navigation"
import { CityLink as Link } from "./CityNavigation"
import { useState, useEffect } from "react"
import { Globe2, Menu, Moon, Sun, X, ChevronDown, WifiOff } from "lucide-react"
import { APP_NAME, routes } from "@/config/site"
import { routing } from "@/i18n/routing"
export function Brand() {
  const locale = useLocale()
  return (
    <Link href={`/${locale}`} className="brand">
      <svg width="39" height="37" viewBox="0 0 40 36" fill="none" aria-hidden="true">
        <path
          d="M4 13H20C28 13 28 2 21 2C18 2 16 4 16 6"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M2 20H32C40 20 40 9 33 9C31 9 30 10 29 12"
          stroke="#27aed8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M8 27H23C29 27 29 35 23 35"
          transform="translate(0 -1)"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      {APP_NAME}
    </Link>
  )
}
export function Shell({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 300000, refetchInterval: 600000, retry: 1 } },
      }),
  )
  const locale = useLocale(),
    t = useTranslations("nav"),
    common = useTranslations("common")
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [online, setOnline] = useState(true)
  useEffect(() => {
    const change = () => setOnline(navigator.onLine)
    change()
    window.addEventListener("online", change)
    window.addEventListener("offline", change)
    return () => {
      window.removeEventListener("offline", change)
      window.removeEventListener("online", change)
    }
  }, [])
  function toggle() {
    const root = document.documentElement
    const mode = root.dataset.theme === "dark" ? "light" : "dark"
    root.dataset.theme = mode
    try {
      localStorage.setItem("theme", mode)
    } catch {}
  }
  return (
    <QueryClientProvider client={client}>
      <a className="skip" href="#main">
        {t("skip")}
      </a>
      <header>
        <div className="wrap head">
          <Brand />
          <nav id="nav" className={open ? "open" : ""}>
            {routes.map((page) => (
              <Link
                key={page}
                prefetch={false}
                href={`/${locale}/${page}`}
                aria-current={path.endsWith("/" + page) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {t(page)}
              </Link>
            ))}
          </nav>
          <div className="tools">
            <label className="lang">
              <Globe2 size={18} />
              {locale.toUpperCase()}
              <ChevronDown size={14} />
              <select
                aria-label={t("language")}
                value={locale}
                onChange={(e) => {
                  const lang = e.target.value
                  document.cookie = `NEXT_LOCALE=${lang};path=/;max-age=31536000;samesite=lax`
                  location.assign(
                    "/" + lang + location.pathname.slice(3) + location.search + location.hash,
                  )
                }}
              >
                {routing.locales.map((l) => (
                  <option key={l} value={l}>
                    {t(l)}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="theme icon" onClick={toggle} aria-label={t("theme")}>
              <Moon size={20} />
              <Sun size={20} />
            </button>
            {!path.endsWith("/forecast") && (
              <Link
                prefetch={false}
                className="btn primary header-cta"
                href={`/${locale}/forecast`}
              >
                {t("open")}
              </Link>
            )}
            <button
              className="menu icon"
              type="button"
              onClick={() => setOpen(!open)}
              aria-controls="nav"
              aria-expanded={open}
              aria-label={t("menu")}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {!online && (
        <div className="offline" role="alert">
          <WifiOff size={16} />
          {common("offline")}
        </div>
      )}
      {children}
    </QueryClientProvider>
  )
}
