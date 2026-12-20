import type { City } from "../lib/contracts"
import { defaultCity } from "./site"

// Shared by demo mode and the idempotent Postgres seed. Postgres assigns its own IDs.
export const initialCities = [
  {
    slug: defaultCity,
    name_kk: "Астана",
    name_ru: "Астана",
    name_en: "Astana",
    lat: 51.139,
    lon: 71.43,
    timezone: process.env.ASTANA_TIMEZONE || "Asia/Almaty",
  },
  {
    slug: "almaty",
    name_kk: "Алматы",
    name_ru: "Алматы",
    name_en: "Almaty",
    lat: 43.2383,
    lon: 76.945,
    timezone: process.env.ALMATY_TIMEZONE || "Asia/Almaty",
  },
  {
    slug: "karaganda",
    name_kk: "Қарағанды",
    name_ru: "Караганда",
    name_en: "Karaganda",
    lat: 49.802,
    lon: 73.087,
    timezone: process.env.KARAGANDA_TIMEZONE || "Asia/Almaty",
  },
] satisfies Omit<City, "id">[]
