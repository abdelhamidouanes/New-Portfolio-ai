import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Hero, { type HeroVisual } from "@/components/Hero";

// Lab pages: compare hero visuals side by side before choosing one.
const VISUALS: HeroVisual[] = ["d20", "card", "voxel"];

export const dynamicParams = false;

export function generateStaticParams() {
  return VISUALS.map((visual) => ({ visual }));
}

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LabPage({ params }: { params: Promise<{ visual: string }> }) {
  const { visual } = await params;
  return (
    <>
      <Nav />
      <main id="main">
        <Hero visual={visual as HeroVisual} />
      </main>
    </>
  );
}
