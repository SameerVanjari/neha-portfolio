import type { Metadata } from "next";
import PhysicalCaseStudy, { PHYSICAL_CASES } from "@/components/case/PhysicalCaseStudy";

export const metadata: Metadata = {
  title: "SWAP – The World | Neha Mayacharya",
  description: PHYSICAL_CASES["swap-world"].description,
};

export default function SwapWorldPage() {
  return <PhysicalCaseStudy config={PHYSICAL_CASES["swap-world"]} />;
}
