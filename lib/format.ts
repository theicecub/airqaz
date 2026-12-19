const formats = new Map<string, Intl.NumberFormat>()
const localDays = new Map<string, Intl.DateTimeFormat>()
const hours = new Map<string, Intl.DateTimeFormat>()
export function number(locale: string, value: number, digits = 0) {
  const key = locale + digits
  let fmt = formats.get(key)
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
    formats.set(key, fmt)
  }
  return fmt.format(value)
}
export const HOUR = 3600000
export function date(
  locale: string,
  timeZone: string,
  time: string | number,
  options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" },
) {
  return new Intl.DateTimeFormat(locale, {
    ...options,
    ...(locale === "kk" && options.month === "short"
      ? { month: "2-digit" as const, day: "2-digit" as const }
      : {}),
    timeZone,
    hourCycle: "h23",
  }).format(new Date(time))
}
export function localDay(zone: string, time: number | string) {
  let fmt = localDays.get(zone)
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    localDays.set(zone, fmt)
  }
  const parts = fmt.formatToParts(new Date(time))
  return ["year", "month", "day"].map((type) => parts.find((p) => p.type === type)?.value).join("-")
}
export const localHour = (zone: string, time: number | string) => {
  let fmt = hours.get(zone)
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en", { hour: "2-digit", hourCycle: "h23", timeZone: zone })
    hours.set(zone, fmt)
  }
  return Number(fmt.format(new Date(time)))
}
export const stamp = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const
