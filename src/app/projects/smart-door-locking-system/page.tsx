import type { Metadata } from "next";
import PhysicalCaseStudy, { PHYSICAL_CASES } from "@/components/case/PhysicalCaseStudy";

export const metadata: Metadata = {
  title: "Smart Door Locking System | Neha Mayacharya",
  description: PHYSICAL_CASES["smart-door-locking-system"].description,
};

export default function SmartDoorLockingSystemPage() {
  return <PhysicalCaseStudy config={PHYSICAL_CASES["smart-door-locking-system"]} />;
}
