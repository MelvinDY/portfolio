import type { Metadata } from "next"
import { sharePicture } from "@/app/lib/site"
import { Inter } from "next/font/google"
import SoftwareProjects from "./software-projects"
import "../../components/hero/lab.css"

/* The optical-size axis makes Inter read like a display face at large sizes. */
const display = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-lab" })

export const metadata: Metadata = {
  title: "Software Projects",
  description:
    "Full-stack software built by Melvin Darial Yogiana, including React, Next.js and TypeScript apps, hackathon projects, and team builds shipped under deadline.",
  alternates: { canonical: "/projects/software" },
  openGraph: {
    title: "Software Projects, Melvin Darial Yogiana",
    description: "React, Next.js and TypeScript apps, hackathon projects, and team builds.",
    url: "/projects/software",
    images: sharePicture("software", "Software projects by Melvin Yogiana"),
  },
}

export default function SoftwareProjectsPage() {
  return (
    <div className={`lab ${display.variable}`}>
      <SoftwareProjects />
    </div>
  )
}
