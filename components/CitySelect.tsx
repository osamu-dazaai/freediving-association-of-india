"use client";

import { useState, useRef, useEffect } from "react";
import { INDIA_CITIES } from "@/lib/data";

interface Props {
  value: string;
  onChange: (city: string) => void;
  placeholder?: string;
  className?: string;
}

export default function CitySelect({ value, onChange, placeholder = "Search city…", className = "" }: Props) {
  const [query, setQuery] = useState(value);
  const [open, setOpen]   = useState(false);
  const ref               = useRef<HTMLDivElement>(null);

  const filtered = query.trim().length > 0
    ? INDIA_CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()))
    : INDIA_CITIES;

  useEffect(() => { setQuery(value); }, [value]);

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <input
        type="text"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        className={`fai-input w-full ${className}`}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <ul
          style={{
            position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
            background: "#0b1628", border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
            borderTop: "none", maxHeight: 220, overflowY: "auto",
            borderRadius: "0 0 6px 6px", margin: 0, padding: 0, listStyle: "none",
          }}
        >
          {filtered.map((city) => (
            <li key={city}>
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); onChange(city); setQuery(city); setOpen(false); }}
                style={{
                  display: "block", width: "100%", textAlign: "left",
                  padding: "8px 12px", fontFamily: "var(--font-body)",
                  fontSize: "0.75rem", color: city === value ? "var(--fai-accent)" : "#a3abbd",
                  background: city === value ? "rgba(var(--fai-accent-rgb),0.08)" : "transparent",
                  border: "none", cursor: "pointer",
                }}
                onMouseEnter={(e) => { if (city !== value) (e.currentTarget as HTMLButtonElement).style.background = "rgba(var(--fai-accent-rgb),0.05)"; }}
                onMouseLeave={(e) => { if (city !== value) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                {city}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
