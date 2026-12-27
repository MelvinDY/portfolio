import type { Metadata } from "next"
import GroceryCaseStudy from "./grocery-case-study"

export const metadata: Metadata = {
  title: "Grocery Price Analysis",
  description:
    "Matching identical products at Woolworths and Coles to see where the two chains price the same, and where they don't.",
  alternates: { canonical: "/projects/data/grocery" },
  openGraph: {
    title: "Grocery Price Analysis, Melvin Darial Yogiana",
    description: "Matching identical products at Woolworths and Coles to see where the two chains price the same, and where they don't.",
    url: "/projects/data/grocery",
  },
}

export default function GroceryPage() {
  return <GroceryCaseStudy />
}
