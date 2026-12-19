import { baseUrl } from "@/config/site"
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dev/", "/api/"] },
    sitemap: baseUrl + "/sitemap.xml",
  }
}
