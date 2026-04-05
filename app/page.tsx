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
        <div className="waterline" />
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
