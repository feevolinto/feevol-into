import type { Metadata } from "next";

import { AboutCanvas } from "@/components/canvas/AboutCanvas";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return <AboutCanvas />;
}
