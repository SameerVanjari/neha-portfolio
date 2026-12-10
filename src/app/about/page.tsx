import type { Metadata } from "next";
import AboutPage from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "About Neha Mayacharya | AI, UX, XR Designer",
  description:
    "About Neha Mayacharya, a product and experience designer working across AI, UX research, spatial computing, and immersive experiences.",
  keywords: ["Neha Mayacharya", "AI experience designer", "UX designer", "XR designer", "product designer"],
};

export default function Page() {
  return <AboutPage />;
}
