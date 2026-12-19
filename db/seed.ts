import { connect } from "./client"
import { cities } from "./schema"
import { astanaZone, defaultCity } from "../config/site"
async function seed() {
  const { db, client } = connect()
  try {
    new Intl.DateTimeFormat("kk", { timeZone: astanaZone })
    await db
      .insert(cities)
      .values({
        slug: defaultCity,
        name_en: "Astana",
        name_kk: "Астана",
        name_ru: "Астана",
        lat: 51.139,
        lon: 71.43,
        timezone: astanaZone,
      })
      .onConflictDoNothing({ target: cities.slug })
  } finally {
    await client.end()
  }
}
void seed()
