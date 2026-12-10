import type { Metadata } from "next";
import ProjectsList from "@/components/ProjectsList";

export const metadata: Metadata = {
  title: "Selected work | Neha Mayacharya",
  description:
    "Selected product, UX, AI, and immersive experience design work by Neha Mayacharya.",
  keywords: ["UX portfolio", "AI design portfolio", "XR design portfolio", "product design case studies"],
};

// Read searchParams on the server and pass `lens` down as a prop.
// This avoids `useSearchParams()` (which suspends during client navigation
// and can leave the page stuck on its fallback until a reload).
export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ lens?: string }>;
}) {
  const { lens } = await searchParams;
  return <ProjectsList lens={lens ?? null} />;
}
