import type { Metadata } from "next";
import PhysicalCaseStudy, { PHYSICAL_CASES } from "@/components/case/PhysicalCaseStudy";

export const metadata: Metadata = {
  title: "Experience Rajasthan | Neha Mayacharya",
  description: PHYSICAL_CASES["experience-rajasthan"].description,
};

export default function ExperienceRajasthanPage() {
  return <PhysicalCaseStudy config={PHYSICAL_CASES["experience-rajasthan"]} />;
}
