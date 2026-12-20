import { it, expect } from "vitest"
import { connect } from "@/db/client"
import {
  cities,
  stations,
  observations,
  forecasts,
  forecastDrivers,
  modelMetrics,
} from "@/db/schema"
import { DbProvider } from "@/lib/data/db"
import { MockProvider } from "@/lib/data/mock"
import { endpoints } from "@/lib/contracts"
it.runIf(process.env.TEST_DB === "true")(
  "reads a new city, complete run, observations and evaluation from Postgres",
  async () => {
    const { db, client } = connect()
    const rollback = new Error("test rollback")
    try {
      await db.transaction(async (tx) => {
        const name = { name_en: "Test", name_ru: "Тест", name_kk: "Тест", lat: 50, lon: 71 }
        const [city] = await tx
          .insert(cities)
          .values({ ...name, timezone: "Asia/Qyzylorda", slug: "integration-test" })
          .returning()
        const [station] = await tx
          .insert(stations)
          .values({ ...name, source: "fixture", city_id: city.id })
          .returning()
        const id = station.id
        const provider = new DbProvider(tx)
        const forecast = (await new MockProvider().forecast(1))!
        const issued_at = new Date(forecast.issued_at)
        const base = { station_id: id, issued_at }
        await tx
          .insert(observations)
          .values({ station_id: id, ts: issued_at, pm25: 12.7, quality_flag: "valid" })
        await tx.insert(forecasts).values(
          forecast.hours.map((row) => ({
            ...row,
            ...base,
            target_ts: new Date(row.target_ts),
            model_version: forecast.model_version,
          })),
        )
        await tx.insert(forecastDrivers).values(forecast.drivers.map((d) => ({ ...d, ...base })))
        await tx.insert(modelMetrics).values({
          horizon_h: 6,
          mae: 3,
          rmse: 4,
          mae_persistence: 5,
          event_f1: 0.6,
          evaluated_at: new Date(),
          model_version: forecast.model_version,
        })
        expect((await provider.cities()).some((c) => c.slug === city.slug)).toBe(true)
        expect((await provider.stations(city.slug))[0].latest?.pm25).toBe(12.7)
        expect(await provider.history(id, forecast.issued_at, forecast.issued_at)).toHaveLength(1)
        const result = endpoints.forecast.parse(await provider.forecast(id))

        if (!result || !("issued_at" in result)) throw Error("Expected a stored forecast")
        expect(result.drivers).toHaveLength(3)
        expect((await provider.grid(city.slug, 24))[0].p50).toBe(result?.hours[24].p50)
        expect(endpoints.metrics.parse(await provider.metrics())[0].event_f1).toBe(0.6)
        throw rollback
      })
    } catch (error) {
      if (error !== rollback) throw error
    } finally {
      await client.end()
    }
  },
)
