import type { Station } from "@/lib/contracts"
import { initialCities } from "./cities"

// AirGradient Map location IDs (not the legacy sensor API IDs). Names are localized
// aliases for the public monitoring locations verified in December 2026.
type Site = [id: number, lat: number, lon: number, kk: string, ru: string, en: string]
const almaty: Site[] = [
  [19451755, 43.241181, 76.933831, "Абай — Сейфуллин", "Абая — Сейфуллина", "Abai – Seifullin"],
  [16019958, 43.2639, 76.8193, "Алматы Арена", "Алматы Арена", "Almaty Arena"],
  [19784207, 43.3238, 76.9111, "Айнабұлақ", "Айнабулак", "Ainabulak"],
  [19797617, 43.3251, 76.9866, "Жас Қанат", "Жас Канат", "Zhas Kanat"],
  [19797641, 43.2414, 76.8608, "Сайран", "Сайран", "Sairan"],
  [19824549, 43.2777, 77.0055, "Думан", "Думан", "Duman"],
  [19824601, 43.208327, 76.819198, "№206 мектеп-гимназия", "Школа-гимназия №206", "School No. 206"],
  [19838063, 43.1944, 76.8876, "Президент саябағы", "Парк Президента", "President’s Park"],
  [19838102, 43.3038, 76.837, "Саялы", "Саялы", "Sayaly"],
  [26836483, 43.2939, 76.9449, "Баум тоғайы", "Роща Баума", "Baum Grove"],
]
const karaganda: Site[] = [
  [99025677, 49.81188255, 73.08911948, "Ерубаев көшесі", "Улица Ерубаева", "Erubayev Street"],
  [95561728, 49.81778108, 73.10574466, "Назарбаев көшесі", "Улица Назарбаева", "Nazarbayev Street"],
  [98956081, 49.799822, 73.135734, "Күлкібаев көшесі", "Улица Кулкибаева", "Kulkibayev Street"],
  [98983912, 49.7964731, 73.0798604, "Ержанов көшесі", "Улица Ержанова", "Erzhanov Street"],
]
// Keep WFS station IDs separate from local demonstration and AirGradient IDs.
export const tabigatBase = 1000000
const astana: Site[] = [
  [tabigatBase + 14, 51.1579, 71.4147, "Сарыарқа", "Сарыарка", "Saryarka"],
  [tabigatBase + 9, 51.1571, 71.4724, "Шығыс орталығы", "Восточный центр", "Eastern Center"],
  [tabigatBase + 7, 51.1232, 71.4844, "Сарайшық", "Сарайшык", "Sarayshyq"],
  [tabigatBase + 8, 51.1854, 71.3451, "Агроқалашық", "Агропосёлок", "Agrosettlement"],
  [tabigatBase + 12, 51.1728, 71.4873, "Өндіріс", "Производство", "Production"],
]
const locations: Record<string, Site[]> = { astana, almaty, karaganda }
export const cities = initialCities.map((c, i) => ({ ...c, id: i + 1 }))
export const networks = cities.map((city) => ({
  city,
  stations: (locations[city.slug] ?? []).map(
    ([id, lat, lon, name_kk, name_ru, name_en]): Station => ({
      id,
      lat,
      lon,
      name_kk,
      name_ru,
      name_en,
      city_id: city.id,
      source:
        city.slug === "astana"
          ? "tabigat"
          : city.slug === "almaty"
            ? "airgradient-aai"
            : "airgradient-arai",
      is_active: true,
    }),
  ),
}))
export type Network = (typeof networks)[number]
