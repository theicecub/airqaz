import type {
  City,
  Latest,
  Prediction,
  Output,
  Observation,
  Metric,
  Station,
} from "@/lib/contracts"
import { air } from "@/lib/aqi"
export interface DataProvider {
  cities(): Promise<City[]>
  stations(city: string): Promise<Latest[]>
  forecast(id: number): Promise<Prediction | null>
  grid(city: string, h: number): Promise<Output<"forecast/grid">>
  history(id: number, from: string, to: string): Promise<Observation[]>
  metrics(): Promise<Metric[]>
}
export function withLatest(s: Station, latest: Observation | null): Latest {
  return { ...s, latest, aqi: latest ? air(latest.pm25).aqi : null }
}
