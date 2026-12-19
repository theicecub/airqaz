import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
export function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("Missing DATABASE_URL")
  const client = postgres(url, { max: 4, prepare: false, idle_timeout: 20, connect_timeout: 8 })
  return { client, db: drizzle(client) }
}
