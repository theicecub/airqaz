import { LiveProvider } from "./live"
import { demo, live } from "@/config/site"
import { MockProvider } from "./mock"
import { DbProvider } from "./db"
import type { DataProvider } from "./provider"
let instance: DataProvider | undefined
export function getProvider(): DataProvider {
  if (instance) return instance
  if (live) instance = new LiveProvider()
  else if (demo) instance = new MockProvider()
  else if (process.env.DATA_PROVIDER === "db") instance = new DbProvider()
  else throw new Error("Unknown DATA_PROVIDER")
  return instance
}
