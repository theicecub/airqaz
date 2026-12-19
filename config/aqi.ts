// US EPA, Table 5 (2024): https://document.airnow.gov/technical-assistance-document-for-the-reporting-of-daily-air-quailty.pdf
export const breakpoints = [
  { category: "good", min: 0, max: 9, lo: 0, hi: 50 },
  { category: "moderate", min: 9.1, max: 35.4, lo: 51, hi: 100 },
  { category: "sensitive", min: 35.5, max: 55.4, lo: 101, hi: 150 },
  { category: "unhealthy", min: 55.5, max: 125.4, lo: 151, hi: 200 },
  { category: "very", min: 125.5, max: 225.4, lo: 201, hi: 300 },
  { category: "hazardous", min: 225.5, max: 325.4, lo: 301, hi: 500 },
] as const
export type Category = (typeof breakpoints)[number]["category"]
