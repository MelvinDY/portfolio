import type { Metadata } from "next"
import { sharePicture } from "@/app/lib/site"
import { Inter } from "next/font/google"
import AllProjects from "./all-projects"
import "../../components/hero/lab.css"

/* The optical-size axis makes Inter read like a display face at large sizes. */
const display = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-lab" })

export const metadata: Metadata = {
  title: "All Projects",
  description:
    "The complete index of Melvin Darial Yogiana's work, spanning data analyses and software builds, from ABS labour-market pipelines to award-winning hackathon projects.",
  alternates: { canonical: "/projects/all" },
  openGraph: {
    title: "All Projects, Melvin Darial Yogiana",
    description: "Every data analysis and software build in one index.",
    url: "/projects/all",
    images: sharePicture("all", "All projects by Melvin Yogiana"),
  },
}

export default function AllProjectsRoute() {
  return (
    <div className={`lab ${display.variable}`}>
      <AllProjects />
    </div>
  )
}
