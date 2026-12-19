import { it, expect } from "vitest"
import kk from "@/messages/kk.json"
import ru from "@/messages/ru.json"
import en from "@/messages/en.json"
function keys(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => keys(v, prefix + "." + k))
  return [
    prefix +
      String(value)
        .match(/\{\w+\}/g)
        ?.sort()
        .join(),
  ]
}
it("keeps the three catalogs and interpolation arguments in sync", () => {
  expect(keys(kk)).toEqual(keys(en))
  expect(keys(ru)).toEqual(keys(en))
})
