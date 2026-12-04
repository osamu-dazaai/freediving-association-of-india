"use client";

import { useState } from "react";
import type { FaqItem } from "./page";

export default function FaqAccordion({ questions }: { questions: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="space-y-2">
      {questions.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={i}
            className="rounded-xl overflow-hidden transition-all"
            style={{
              background: isOpen
                ? "rgba(var(--fai-accent-rgb),0.06)"
                : "rgba(255,255,255,0.03)",
              border: `1px solid ${isOpen ? "rgba(var(--fai-accent-rgb),0.3)" : "rgba(255,255,255,0.07)"}`,
            }}
          >
            <button
              className="w-full text-left px-5 py-4 flex items-center justify-between gap-4"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span
                className="font-headline font-semibold text-sm sm:text-base leading-snug"
                style={{ color: "#e8edf5" }}
              >
                {item.question}
              </span>
              <span
                className="material-symbols-outlined shrink-0 transition-transform"
                style={{
                  color: "var(--fai-accent)",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                expand_more
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5">
                <p
                  className="font-body text-sm leading-relaxed"
                  style={{ color: "#a3abbd" }}
                >
                  {item.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
