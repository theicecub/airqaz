import { initialCities } from "@/config/cities"
import type { Station } from "@/lib/contracts"

type Location = [kk: string, ru: string, en: string, lat: number, lon: number, pmOffset: number]
type Profile = { firstId: number; windPhase: number; winterTemp: number; sites: Location[] }
// Synthetic locations near landmarks, not physical monitoring stations.
const profiles: Record<string, Profile> = {
  astana: {
    firstId: 1,
    windPhase: 0,
    winterTemp: -15,
    sites: [
      ["Бәйтерек", "Байтерек", "Baiterek", 51.1282, 71.4305, 0],
      ["Хан Шатыр", "Хан Шатыр", "Khan Shatyr", 51.1325, 71.4036, 4],
      ["Ботаникалық бақ", "Ботанический сад", "Botanical Garden", 51.105, 71.422, -8],
      ["EXPO", "ЭКСПО", "EXPO", 51.09, 71.415, -3],
      ["Орталық саябақ", "Центральный парк", "Central Park", 51.155, 71.42, -5],
      ["Астана-1 вокзалы", "Вокзал Астана-1", "Astana-1 Station", 51.195, 71.41, 18],
      ["Президент саябағы", "Президентский парк", "Presidential Park", 51.121, 71.462, -4],
      ["Оңтүстік-Шығыс", "Юго-Восток", "Southeast", 51.132, 71.51, 12],
      ["Жастар шағын ауданы", "Микрорайон Жастар", "Zhastar", 51.168, 71.455, 9],
    ],
  },
  almaty: {
    firstId: 101,
    windPhase: 2.1,
    winterTemp: -4,
    sites: [
      ["Республика алаңы", "Площадь Республики", "Republic Square", 43.2381, 76.9454, 6],
      ["Көктөбе", "Кок-Тобе", "Kok Tobe", 43.233, 76.976, -9],
      ["Алматы-2 вокзалы", "Вокзал Алматы-2", "Almaty-2 Station", 43.2735, 76.9397, 18],
      ["Ботаникалық бақ", "Ботанический сад", "Botanical Garden", 43.2194, 76.905, -4],
      ["Орталық саябақ", "Центральный парк", "Central Park", 43.2634, 76.9732, 9],
      ["Сайран", "Сайран", "Sairan", 43.242, 76.863, 12],
      ["Орбита", "Орбита", "Orbita", 43.201, 76.876, 2],
      ["Алматы Арена", "Алматы Арена", "Almaty Arena", 43.264, 76.815, 20],
      ["Алматы-1 вокзалы", "Вокзал Алматы-1", "Almaty-1 Station", 43.34, 76.948, 24],
    ],
  },
  karaganda: {
    firstId: 201,
    windPhase: 4.3,
    winterTemp: -13,
    sites: [
      ["Тәуелсіздік алаңы", "Площадь Независимости", "Independence Square", 49.8056, 73.0873, 5],
      ["Орталық саябақ", "Центральный парк", "Central Park", 49.8041, 73.0612, -4],
      ["Теміржол вокзалы", "Железнодорожный вокзал", "Railway Station", 49.7911, 73.084, 10],
      ["Оңтүстік-Шығыс", "Юго-Восток", "Southeast", 49.774, 73.143, 1],
      ["Майқұдық", "Майкудук", "Maikuduk", 49.869, 73.165, 19],
      ["Михайловка", "Михайловка", "Mikhailovka", 49.79, 73.034, 8],
      ["Жеңіс саябағы", "Парк Победы", "Victory Park", 49.768, 73.115, -5],
      ["Хайуанаттар бағы", "Зоопарк", "Zoo", 49.819, 73.102, 2],
      ["Жаңа Тихоновка", "Новая Тихоновка", "Novaya Tikhonovka", 49.862, 73.075, 14],
    ],
  },
}
export const demoCities = initialCities.map((city, i) => ({ ...city, id: i + 1 }))
export const sites = demoCities.flatMap((city) => {
  const { firstId, windPhase, winterTemp, sites } = profiles[city.slug]
  return sites.map(([name_kk, name_ru, name_en, lat, lon, pmOffset], i) => {
    const station: Station = {
      id: firstId + i,
      city_id: city.id,
      name_kk,
      name_ru,
      name_en,
      lat,
      lon,
      source: "synthetic",
      is_active: true,
    }
    return { station, city, pmOffset, windPhase, winterTemp }
  })
})
export const byStation = new Map(sites.map((site) => [site.station.id, site]))
export const cityStations = (slug: string) =>
  sites.filter((site) => site.city.slug === slug).map((site) => site.station)
