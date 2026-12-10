import type { Metadata } from "next";
import PhysicalCaseStudy, { PHYSICAL_CASES } from "@/components/case/PhysicalCaseStudy";

export const metadata: Metadata = {
  title: "PhysioTrain | Neha Mayacharya",
  description: PHYSICAL_CASES.physiotraining.description,
};

export default function PhysioTrainingPage() {
  return <PhysicalCaseStudy config={PHYSICAL_CASES.physiotraining} />;
}
