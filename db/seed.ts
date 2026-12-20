import { connect } from "./client"
import { cities } from "./schema"
import { initialCities } from "../config/cities"
async function seed() {
  const { db, client } = connect()
  try {
    for (const city of initialCities) new Intl.DateTimeFormat("kk", { timeZone: city.timezone })
    await db.insert(cities).values(initialCities).onConflictDoNothing({ target: cities.slug })
  } finally {
    await client.end()
  }
}
void seed()
