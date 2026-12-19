import { notFound } from "next/navigation"
import kk from "@/messages/kk.json"
export default function Glyphs() {
  if (process.env.NODE_ENV !== "development") notFound()
  return (
    <main className="wrap py-12 text-3xl">
      {[400, 500, 600, 700].map((weight) => (
        <p className="mb-6" key={weight} style={{ fontWeight: weight }}>
          {weight} {kk.glyphs}
        </p>
      ))}
    </main>
  )
}
