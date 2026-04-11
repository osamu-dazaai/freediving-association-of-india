import Image from "next/image";
import OceanCanvas from "@/components/OceanCanvas";
import Hero from "@/components/Hero";
import About from "@/components/About";
import TeamGrid from "@/components/TeamGrid";
import RecordsTable from "@/components/RecordsTable";
import Events from "@/components/Events";
import JoinCTA from "@/components/JoinCTA";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <OceanCanvas />
      <main style={{ position: "relative", zIndex: 10 }}>
        <Hero />
        {/* Cinematic freediving photo strip */}
        <div className="relative w-full overflow-hidden" style={{ height: "55vh", maxHeight: 520 }}>
          <Image
            src="/team/freediving.png"
            alt="Freediver ascending through an underwater canyon"
            fill
            unoptimized
            style={{ objectFit: "cover", objectPosition: "center 30%" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(6,14,27,0.6) 0%, rgba(6,14,27,0.1) 40%, rgba(6,14,27,0.1) 60%, rgba(6,14,27,0.7) 100%)",
            }}
          />
        </div>
        <About />
        <TeamGrid />
        <RecordsTable />
        <Events />
        <JoinCTA />
      </main>
      <Footer />
    </>
  );
}
