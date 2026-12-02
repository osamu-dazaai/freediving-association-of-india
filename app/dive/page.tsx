import type { Metadata } from "next";
import OceanCanvas from "@/components/OceanCanvas";
import DiveAbyss from "@/components/DiveAbyss";
import { getDepthMilestones } from "@/lib/records";

export const metadata: Metadata = {
  title: "Dive into the Abyss | Freediving Association of India",
  description:
    "Scroll to descend past every Indian national depth record — CWT, CWTB, CNF and FIM, men's and women's — down to 73 metres. Watch Boyle's Law compress lung volume in real time.",
};

export const revalidate = 3600; // depth records come from Supabase — re-read hourly

export default async function DivePage() {
  const milestones = await getDepthMilestones();

  return (
    <>
      <OceanCanvas />
      <main style={{ position: "relative", zIndex: 10 }}>
        <DiveAbyss milestones={milestones} />
      </main>
    </>
  );
}
