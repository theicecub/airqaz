export const APP_NAME = "AirQaz"
export const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
export const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
export const github = process.env.NEXT_PUBLIC_GITHUB_URL
export const routes = ["forecast", "history", "methodology", "about"] as const
export const defaultCity = "astana"
export const mode = process.env.DATA_PROVIDER ?? "live"
export const demo = mode === "mock"
export const live = mode === "live"
