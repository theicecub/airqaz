import type {
  City,
  Latest,
  Forecast,
  GridValue,
  Observation,
  Metric,
  Station,
} from "@/lib/contracts"
import { air } from "@/lib/aqi"
export interface DataProvider {
  cities(): Promise<City[]>
  stations(city: string): Promise<Latest[]>
  forecast(id: number): Promise<Forecast | null>
  grid(city: string, h: number): Promise<GridValue[]>
  history(id: number, from: string, to: string): Promise<Observation[]>
  metrics(): Promise<Metric[]>
}
export function withLatest(s: Station, latest: Observation | null): Latest {
  return { ...s, latest, aqi: latest ? air(latest.pm25).aqi : null }
}
