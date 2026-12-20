import type { Sample } from "./forecast"

// Mercator northing expressed on the same scale as longitude. A circle in
// these coordinates remains circular on MapLibre's flat map at every zoom.
export const northing = (lat: number) =>
  (Math.asinh(Math.tan((lat * Math.PI) / 180)) * 180) / Math.PI
export const latitude = (y: number) => (Math.atan(Math.sinh((y * Math.PI) / 180)) * 180) / Math.PI
export type MapPoint = [number, number]
export function heatExtent(samples: Sample[]) {
  if (!samples.length) return null
  const xs = samples.map((p) => p.lon),
    ys = samples.map((p) => northing(p.lat))
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2,
    cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const radius = Math.max(0.03, ...xs.map((x, i) => Math.hypot(x - cx, ys[i] - cy) * 1.25))
  const west = cx - radius,
    east = cx + radius,
    north = latitude(cy + radius),
    south = latitude(cy - radius)
  const coordinates: [MapPoint, MapPoint, MapPoint, MapPoint] = [
    [west, north],
    [east, north],
    [east, south],
    [west, south],
  ]
  return { cx, cy, radius, coordinates }
}
// Distances are fractions of the disk radius. Keep station values legible
// through 80% of the radius and taper smoothly to transparent at the edge.
export function heatOpacity(x: number, y: number) {
  const fraction = Math.max(0, Math.min(1, (1 - Math.hypot(x, y)) / 0.2))
  return fraction * fraction * (3 - 2 * fraction)
}
