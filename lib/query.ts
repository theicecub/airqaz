"use client"
import { useQuery } from "@tanstack/react-query"
import { envelope, endpoints, failure, type Key, type Output } from "./contracts"
export function useApi<K extends Key>(
  key: K,
  params: Record<string, string | number> = {},
  enabled = true,
) {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))
  return useQuery<Output<K>>({
    queryKey: [key, params],
    enabled,
    queryFn: async ({ signal }) => {
      const res = await fetch(`/api/${key}?${qs}`, { signal })
      const json: unknown = await res.json()
      if (!res.ok) throw new Error(failure.parse(json).error)
      const result = envelope(endpoints[key]).parse(json)
      if (result.demo !== document.body.classList.contains("demo")) throw new Error("Mode changed")
      return result.data as Output<K>
    },
  })
}
export const nameOf = (row: { name_kk: string; name_en: string; name_ru: string }, l: string) =>
  l === "kk" ? row.name_kk : l === "ru" ? row.name_ru : row.name_en
