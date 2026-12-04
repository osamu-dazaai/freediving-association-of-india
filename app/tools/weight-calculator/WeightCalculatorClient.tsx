"use client";

import { useState } from "react";

interface CalcInputs {
  bodyWeight: string;
  wetsuitMm: string;
  material: "standard" | "yamamoto" | "none";
  waterType: "salt" | "fresh" | "brackish";
  discipline: "pool" | "open";
}

interface CalcResult {
  recommended: number;
  min: number;
  max: number;
  explanation: string;
}

function calculate(inputs: CalcInputs): CalcResult | null {
  const bw = parseFloat(inputs.bodyWeight);
  const mm = parseFloat(inputs.wetsuitMm);
  if (isNaN(bw) || bw <= 0) return null;
  if (isNaN(mm) || mm < 0) return null;

  // Base buoyancy from wetsuit (litres of displacement per mm, approximated)
  // Standard neoprene ~0.5L per mm per standard torso; Yamamoto ~0.4L per mm (denser, less buoyancy)
  const buoyancyPerMm = inputs.material === "yamamoto" ? 0.35 : inputs.material === "none" ? 0 : 0.5;
  const wetsuitBuoyancy = mm * buoyancyPerMm; // approximate kg of buoyancy added by suit

  // Salt water adds ~2–3 kg buoyancy vs fresh water for an average person
  const waterBonus = inputs.waterType === "salt" ? 2.5 : inputs.waterType === "brackish" ? 1.5 : 0;

  // Body fat adjustment — approximated as a fraction of body weight
  // Lean body (high density) needs more weight; average body ~2–3% of BW as base
  const bodyBase = bw * 0.025;

  const raw = bodyBase + wetsuitBuoyancy + waterBonus;
  const recommended = Math.round(raw * 2) / 2; // round to nearest 0.5
  const min = Math.max(0, recommended - 1);
  const max = recommended + 1.5;

  const parts: string[] = [];
  parts.push(`Body base: ~${bodyBase.toFixed(1)} kg`);
  if (mm > 0) parts.push(`${mm}mm ${inputs.material} suit: +${wetsuitBuoyancy.toFixed(1)} kg`);
  if (inputs.waterType !== "fresh") parts.push(`${inputs.waterType} water: +${waterBonus} kg`);

  return {
    recommended,
    min,
    max,
    explanation: parts.join(" · "),
  };
}

export default function WeightCalculatorClient() {
  const [inputs, setInputs] = useState<CalcInputs>({
    bodyWeight: "",
    wetsuitMm: "3",
    material: "standard",
    waterType: "salt",
    discipline: "open",
  });

  const result = calculate(inputs);

  function set<K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Inputs */}
      <div
        className="p-7 rounded-2xl"
        style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.14)" }}
      >
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-6">Your Details</h2>
        <div className="space-y-5">
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Body Weight (kg)
            </label>
            <input
              type="number"
              min={30}
              max={200}
              placeholder="e.g. 70"
              value={inputs.bodyWeight}
              onChange={(e) => set("bodyWeight", e.target.value)}
              className="fai-input w-full"
            />
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Wetsuit Thickness (mm)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {["0", "1.5", "3", "5", "7"].map((v) => (
                <button
                  key={v}
                  onClick={() => set("wetsuitMm", v)}
                  className="py-2 rounded-lg font-label text-xs uppercase tracking-wider transition-all"
                  style={{
                    background:
                      inputs.wetsuitMm === v
                        ? "rgba(var(--fai-accent-rgb),0.18)"
                        : "rgba(255,255,255,0.04)",
                    border:
                      inputs.wetsuitMm === v
                        ? "1px solid rgba(var(--fai-accent-rgb),0.6)"
                        : "1px solid rgba(255,255,255,0.1)",
                    color: inputs.wetsuitMm === v ? "var(--fai-accent)" : "#a3abbd",
                  }}
                >
                  {v === "0" ? "None" : `${v}mm`}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Neoprene Material
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "none", label: "No Suit" },
                  { value: "standard", label: "Standard" },
                  { value: "yamamoto", label: "Yamamoto" },
                ] as { value: CalcInputs["material"]; label: string }[]
              ).map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => set("material", value)}
                  className="py-2 rounded-lg font-label text-xs uppercase tracking-wider transition-all"
                  style={{
                    background:
                      inputs.material === value
                        ? "rgba(var(--fai-accent-rgb),0.18)"
                        : "rgba(255,255,255,0.04)",
                    border:
                      inputs.material === value
                        ? "1px solid rgba(var(--fai-accent-rgb),0.6)"
                        : "1px solid rgba(255,255,255,0.1)",
                    color: inputs.material === value ? "var(--fai-accent)" : "#a3abbd",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Water Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "salt", label: "Salt" },
                  { value: "brackish", label: "Brackish" },
                  { value: "fresh", label: "Fresh" },
                ] as { value: CalcInputs["waterType"]; label: string }[]
              ).map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => set("waterType", value)}
                  className="py-2 rounded-lg font-label text-xs uppercase tracking-wider transition-all"
                  style={{
                    background:
                      inputs.waterType === value
                        ? "rgba(123,97,255,0.18)"
                        : "rgba(255,255,255,0.04)",
                    border:
                      inputs.waterType === value
                        ? "1px solid rgba(123,97,255,0.6)"
                        : "1px solid rgba(255,255,255,0.1)",
                    color: inputs.waterType === value ? "#7B61FF" : "#a3abbd",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      <div>
        <div
          className="p-7 rounded-2xl mb-5"
          style={{ background: "rgba(var(--fai-accent-rgb),0.05)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}
        >
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-5">
            Recommended Ballast
          </h2>
          {result ? (
            <>
              <div className="text-center py-6">
                <div
                  className="font-headline text-7xl font-bold mb-1"
                  style={{ color: "var(--fai-accent)" }}
                >
                  {result.recommended}
                </div>
                <div className="font-label text-sm uppercase tracking-widest text-on-surface-variant">
                  kg
                </div>
              </div>
              <div
                className="flex justify-between text-center mt-2 p-4 rounded-xl"
                style={{ background: "rgba(0,0,0,0.3)" }}
              >
                <div>
                  <div className="font-headline text-2xl font-bold text-on-surface">{result.min}</div>
                  <div className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mt-1">
                    Minimum
                  </div>
                </div>
                <div className="text-on-surface-variant text-sm self-center">—</div>
                <div>
                  <div className="font-headline text-2xl font-bold text-on-surface">{result.max}</div>
                  <div className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mt-1">
                    Maximum
                  </div>
                </div>
              </div>
              <p className="font-body text-xs text-on-surface-variant mt-4 leading-relaxed">
                <span className="font-medium">Breakdown: </span>{result.explanation}
              </p>
            </>
          ) : (
            <div className="text-center py-10">
              <span className="material-symbols-outlined text-5xl mb-3 block" style={{ color: "rgba(var(--fai-accent-rgb),0.3)" }}>
                monitor_weight
              </span>
              <p className="font-body text-sm text-on-surface-variant">
                Enter your body weight to calculate
              </p>
            </div>
          )}
        </div>

        <div
          className="p-5 rounded-xl"
          style={{ background: "rgba(255,113,108,0.06)", border: "1px solid rgba(255,113,108,0.2)" }}
        >
          <div className="flex gap-3 items-start">
            <span className="material-symbols-outlined text-xl mt-0.5" style={{ color: "#ff716c" }}>
              warning
            </span>
            <div>
              <p className="font-label text-xs uppercase tracking-wider mb-1" style={{ color: "#ff716c" }}>
                Always verify in water
              </p>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                This calculator gives a starting estimate. Always test your weighting in a
                controlled pool session first. An instructor can help you fine-tune.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
