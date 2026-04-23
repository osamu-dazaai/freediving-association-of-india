import type { Metadata } from "next";
import EqualilsationClient from "@/components/EqualisationClient";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Equalisation Guide — Frenzel, Mouthfill & More | FAI",
  description:
    "The complete guide to freediving equalisation in India. Compare Valsalva, Frenzel, and Mouthfill techniques. Interactive troubleshooter, exercise guide, and depth limits explained.",
  keywords: [
    "freediving equalisation",
    "frenzel technique freediving",
    "mouthfill freediving",
    "how to equalize freediving india",
    "freediving ear problems",
    "freediving equalization technique",
    "valsalva vs frenzel",
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best equalisation technique for freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Frenzel is the gold standard for recreational and competitive freediving. Unlike Valsalva (which requires lung pressure), Frenzel uses the tongue as a piston and works independently of lung volume — making it effective at deeper depths. Most AIDA courses teach Frenzel from AIDA 2 onwards.",
      },
    },
    {
      "@type": "Question",
      name: "At what depth does Valsalva stop working for freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Valsalva becomes unreliable below 15–20m. At depth, the lungs compress and there isn't enough pressure differential to force air into the Eustachian tubes. Divers attempting to push Valsalva deeper risk a middle ear squeeze (barotrauma).",
      },
    },
    {
      "@type": "Question",
      name: "How long does it take to learn the Frenzel technique?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Most students achieve basic dry-land Frenzel within 1–4 weeks of daily 10-minute practice sessions. Getting it reliably underwater and on the descent typically takes 1–3 months of consistent pool or open-water practice.",
      },
    },
    {
      "@type": "Question",
      name: "What should I do if I can't equalise on descent?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Stop immediately, ascend 1–2 metres, re-equalise, then descend slowly. Never force through ear pain — this indicates the Eustachian tube is closed and forcing pressure will cause barotrauma. If you cannot equalise after two attempts, abort the dive.",
      },
    },
    {
      "@type": "Question",
      name: "Can I freedive with a cold or congestion?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Congestion blocks the Eustachian tubes, making equalisation impossible or unreliable. Freediving with congestion carries a high risk of middle ear squeeze, perforated eardrum, or sinus squeeze. Wait until fully clear before diving.",
      },
    },
  ],
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Learn the Frenzel Equalisation Technique for Freediving",
  description:
    "Step-by-step guide to learning the Frenzel technique — the standard equalisation method for recreational and competitive freediving.",
  totalTime: "PT30D",
  step: [
    {
      "@type": "HowToStep",
      name: "Find your soft palate",
      text: "Pinch your nose closed. Without blowing, use the back of your tongue to block airflow at the throat. Practice moving the back of the tongue up and back to seal the airway — this is the Frenzel lock.",
    },
    {
      "@type": "HowToStep",
      name: "Practise the T–K tongue piston",
      text: "With your nose pinched and throat sealed, say 'T' or 'K' silently — feel how the tongue body moves upward. This upward tongue motion is what pressurises the middle ear. Practise 50 reps per day dry-land.",
    },
    {
      "@type": "HowToStep",
      name: "Combine piston with glottis closure",
      text: "Close the glottis (like holding your breath mid-exhale), pinch the nose, then drive the tongue piston. You should feel air move into your ears without any chest or diaphragm involvement. This is a pure Frenzel.",
    },
    {
      "@type": "HowToStep",
      name: "Transfer to water — shallow pool",
      text: "In chest-deep water (1.5m), duck under and try equalising with the new technique every 30 cm of descent. Start at FRC (functional residual capacity) — exhale half your air first — to simulate deeper lung compression.",
    },
    {
      "@type": "HowToStep",
      name: "Advance depth incrementally",
      text: "Move to a 5m pool rope. Descend 1m at a time, equalising before any pressure is felt. Never wait for discomfort. As the technique solidifies, progress to 10m, 15m, and beyond.",
    },
  ],
};

export default function EqualisationPage() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <JsonLd data={howToSchema} />
      <EqualilsationClient />
    </>
  );
}
