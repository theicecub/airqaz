export const APP_NAME = "AirQaz"
export const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
export const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
export const github = process.env.NEXT_PUBLIC_GITHUB_URL
export const routes = ["forecast", "history", "methodology", "about"] as const
export const defaultCity = "astana"
export const astanaZone = process.env.ASTANA_TIMEZONE || "Asia/Almaty"
export const demo = (process.env.DATA_PROVIDER ?? "mock") === "mock"
