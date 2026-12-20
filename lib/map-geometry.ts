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

export type Viewbox = { width: number; height: number; top: number; bottom: number; side: number }
type Extent = NonNullable<ReturnType<typeof heatExtent>>
// Fit a projected disk in the usable map rectangle between the controls and timeline.
export function cityFrame(area: Extent, box: Viewbox) {
  const { cx, cy, radius } = area
  const diameter = Math.max(
    32,
    Math.min(box.width - 2 * box.side, box.height - box.top - box.bottom),
  )
  const zoom = Math.min(16, Math.log2((diameter * 360) / (512 * radius * 2)))
  const state = {
    longitude: cx,
    latitude: latitude(cy),
    zoom,
    padding: { top: box.top, bottom: box.bottom, left: box.side, right: box.side },
  }
  const bounds: [number, number, number, number] = [
    cx - radius,
    latitude(cy - radius),
    cx + radius,
    latitude(cy + radius),
  ]
  return { state, bounds, radius, cx, cy }
}
// No panning at overview scale. At closer zooms the center can move inside
// the selected network, but never farther than its visible coverage.
export function clampCity(
  frame: ReturnType<typeof cityFrame>,
  lon: number,
  lat: number,
  z: number,
) {
  const { state, radius, cx, cy } = frame
  const zoom = Math.max(state.zoom, Math.min(18, z))
  const limit = radius * (1 - 2 ** (state.zoom - zoom))
  const dx = lon - cx,
    dy = northing(Math.max(-85, Math.min(85, lat))) - cy
  const fraction = Math.min(1, limit / Math.max(1e-12, Math.hypot(dx, dy)))
  return { lon: cx + dx * fraction, lat: latitude(cy + dy * fraction), zoom }
}
