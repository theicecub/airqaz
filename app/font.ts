import { Inter } from "next/font/google"
export const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: "variable",
  display: "swap",
  fallback: ["Noto Sans", "system-ui", "sans-serif"],
  variable: "--inter",
})
