import rings from "@/config/kazakhstan.json"
import { latitude, northing, type MapPoint } from "./map-geometry"

// Natural Earth 1:10m Admin 0 Countries, KAZ exterior rings, five decimal places.
// Public domain. Keep the mainland (including the Baikonur lease area) and islands.
// https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson
const edges = rings.flatMap((ring) => {
  const points = ring.map(([x, lat]) => [x, northing(lat)])
  return points.slice(1).map(([bx, by], i) => {
    const [x, y] = points[i],
      dx = bx - x,
      dy = by - y
    return { x, y, dx, dy, by, lengthSquared: dx * dx + dy * dy }
  })
})
const points = rings.flat()
const xs = points.map((p) => p[0]),
  ys = points.map((p) => p[1])
export const countryBounds: [number, number, number, number] = [
  Math.min(...xs),
  Math.min(...ys),
  Math.max(...xs),
  Math.max(...ys),
]
export const outsideCountry = {
  type: "Polygon" as const,
  coordinates: [
    [
      [-180, -85.051129],
      [180, -85.051129],
      [180, 85.051129],
      [-180, 85.051129],
      [-180, -85.051129],
    ],
    ...rings,
  ],
}

function contains(x: number, y: number) {
  let inside = false
  for (const e of edges) {
    if (e.y > y !== e.by > y && x < e.x + ((y - e.y) * e.dx) / e.dy) inside = !inside
  }
  return inside
}

// Snap an attempted pan outside the country to the closest point on the
// actual outline. The same projection and outline drive the outside mask.
export function restrictCenter(lon: number, lat: number): MapPoint {
  const y = northing(Math.max(-85, Math.min(85, lat)))
  if (contains(lon, y)) return [lon, lat]
  let nearest = Infinity,
    px = 0,
    py = 0
  for (const e of edges) {
    const t = Math.min(1, Math.max(0, ((lon - e.x) * e.dx + (y - e.y) * e.dy) / e.lengthSquared))
    const x0 = e.x + t * e.dx,
      y0 = e.y + t * e.dy
    const dist = (x0 - lon) ** 2 + (y0 - y) ** 2
    if (dist < nearest) {
      nearest = dist
      px = x0
      py = y0
    }
  }
  return [px, latitude(py)]
}
