import type { Metadata } from "next"
import { sharePicture } from "@/app/lib/site"
import StatsDashboard from "./stats-dashboard"

export const metadata: Metadata = {
  title: "Site Stats",
  description: "Live first-party analytics for this site.",
  openGraph: {
    title: "Site Stats, Melvin Darial Yogiana",
    description: "Live first-party analytics for this site.",
    url: "/stats",
    images: sharePicture("stats", "Live stats for Melvin Yogiana’s site"),
  },
  // Excluded from the sitemap and disallowed in robots.ts — a live dashboard
  // is not a landing page, and indexing it would dilute the name query.
  robots: { index: false, follow: true },
}

export default function StatsPage() {
  return <StatsDashboard />
}
