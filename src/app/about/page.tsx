import type { Metadata } from "next"
import { sharePicture } from "@/app/lib/site"
import { Inter } from "next/font/google"
import About from "./about"
import "../components/hero/lab.css"

/* The optical-size axis makes Inter read like a display face at large sizes. */
const display = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-lab" })

export const metadata: Metadata = {
  title: "About",
  description:
    "About Melvin Darial Yogiana, an Indonesian Computer Science graduate from UNSW Sydney, working as both a data analyst and a full-stack developer. Hackathon winner, UNIHACK 2026, and tech lead at PPIA UNSW.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About, Melvin Darial Yogiana",
    description:
      "An Indonesian Computer Science graduate from UNSW Sydney, equal parts data analyst and full-stack developer.",
    url: "/about",
    images: sharePicture("about", "About Melvin Yogiana"),
  },
}

export default function AboutPage() {
  return (
    <div className={`lab ${display.variable}`}>
      <About />
    </div>
  )
}
