"use client";

import { useEffect } from "react";

export default function ScrollReveal() {
  useEffect(() => {
    const trigger = () => {
      document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.88) el.classList.add("in");
      });
    };
    window.addEventListener("scroll", trigger, { passive: true });
    trigger();
    return () => window.removeEventListener("scroll", trigger);
  }, []);
  return null;
}
