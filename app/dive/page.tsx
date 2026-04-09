import type { Metadata } from "next";
import OceanCanvas from "@/components/OceanCanvas";
import DiveAbyss from "@/components/DiveAbyss";

export const metadata: Metadata = {
  title: "Dive into the Abyss | Freediving Association of India",
  description:
    "Scroll to descend 73 metres — India's national freediving record set by Bux Khurana in Constant Weight (CWT). Watch Boyle's Law compress lung volume in real time.",
};

export default function DivePage() {
  return (
    <>
      <OceanCanvas />
      <main style={{ position: "relative", zIndex: 10 }}>
        <DiveAbyss />
      </main>
    </>
  );
}
