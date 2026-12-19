import "../../globals.css"
import { demo } from "@/config/site"
import kk from "@/messages/kk.json"
import { inter } from "../../font"
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk" className={inter.variable}>
      <body className={demo ? "demo" : ""}>
        {demo && <div className="banner">{kk.nav.demo}</div>}
        {children}
      </body>
    </html>
  )
}
