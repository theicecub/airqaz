import { unstable_cache } from "next/cache"
import { demo, live, mode } from "@/config/site"
import { getProvider } from "./data"
import { envelope, endpoints, inputs, failure, type Key } from "./contracts"
import type { DataProvider } from "./data/provider"
import type { z } from "zod"
function handler<K extends Key>(
  key: K,
  read: (db: DataProvider, query: z.output<(typeof inputs)[K]>) => Promise<unknown>,
) {
  const cacheFor = (slot: number) =>
    unstable_cache(
      async (query: z.output<(typeof inputs)[K]>) =>
        envelope(endpoints[key]).parse({ data: await read(getProvider(), query), demo }),
      [key, mode, "v2", String(slot)],
      { revalidate: 600 },
    )
  return async (request: Request) => {
    const query = inputs[key].safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!query.success)
      return Response.json(failure.parse({ error: "invalid_query" }), { status: 400 })
    try {
      const load = cacheFor(live && key !== "history" ? Math.floor(Date.now() / 600000) : 0)
      return Response.json(await load(query.data as z.output<(typeof inputs)[K]>), {
        headers: { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=60" },
      })
    } catch {
      return Response.json(failure.parse({ error: "unavailable" }), { status: 503 })
    }
  }
}
export const api = {
  cities: handler("cities", (db) => db.cities()),
  stations: handler("stations", (db, q) => db.stations(q.city)),
  forecast: handler("forecast", (db, q) => db.forecast(q.station)),
  grid: handler("forecast/grid", (db, q) => db.grid(q.city, q.h)),
  history: handler("history", (db, q) => db.history(q.station, q.from, q.to)),
  metrics: handler("metrics", (db) => db.metrics()),
}
