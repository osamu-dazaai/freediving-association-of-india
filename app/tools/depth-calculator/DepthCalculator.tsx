"use client";

import { useState, useCallback } from "react";

type DepthUnit = "m" | "ft" | "msw";

interface DepthResult {
  metres: number;
  feet: number;
  msw: number;
  atm: number;
  bar: number;
  psi: number;
  lungFraction: number; // fraction of surface TLC remaining
  lungVolume: number;   // litres (based on TLC input)
  bloodShift: boolean;
  squezeRisk: "low" | "moderate" | "high";
}

function calcDepth(
  rawValue: number,
  unit: DepthUnit,
  tlc: number,
  rv: number
): DepthResult {
  // convert to metres
  let metres: number;
  if (unit === "ft") metres = rawValue * 0.3048;
  else if (unit === "msw") metres = rawValue; // 1 msw ≈ 1 m for standard seawater
  else metres = rawValue;

  const feet = metres / 0.3048;
  const msw = metres;
  // absolute pressure in ATM: 1 atm + depth/10
  const atm = 1 + metres / 10;
  const bar = atm * 1.01325;
  const psi = atm * 14.696;

  // Boyle's law: lung volume fraction = 1 / atm
  const lungFraction = 1 / atm;
  const lungVolume = tlc * lungFraction;

  // Blood shift helps maintain lung structure below ~30m
  const bloodShift = metres >= 30;

  // Squeeze risk: when compressed volume approaches RV
  const rvFraction = rv / tlc;
  let squezeRisk: "low" | "moderate" | "high";
  if (lungFraction > rvFraction * 1.5) squezeRisk = "low";
  else if (lungFraction > rvFraction) squezeRisk = "moderate";
  else squezeRisk = "high";

  return {
    metres: Math.round(metres * 10) / 10,
    feet: Math.round(feet * 10) / 10,
    msw: Math.round(msw * 10) / 10,
    atm: Math.round(atm * 100) / 100,
    bar: Math.round(bar * 100) / 100,
    psi: Math.round(psi * 10) / 10,
    lungFraction: Math.round(lungFraction * 1000) / 1000,
    lungVolume: Math.round(lungVolume * 100) / 100,
    bloodShift,
    squezeRisk,
  };
}

const RISK_COLORS: Record<string, string> = {
  low: "#34C759",
  moderate: "#FF9500",
  high: "#ff716c",
};

const RISK_LABELS: Record<string, string> = {
  low: "Low",
  moderate: "Moderate — breathe fully before diving",
  high: "High — depth exceeds typical residual volume",
};

export default function DepthCalculator() {
  const [rawInput, setRawInput] = useState("20");
  const [unit, setUnit] = useState<DepthUnit>("m");
  const [tlc, setTlc] = useState("6.0");
  const [rv, setRv] = useState("1.5");

  const depth = parseFloat(rawInput) || 0;
  const tlcNum = parseFloat(tlc) || 6;
  const rvNum = parseFloat(rv) || 1.5;

  const result = useCallback(
    () => calcDepth(depth, unit, tlcNum, rvNum),
    [depth, unit, tlcNum, rvNum]
  )();

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(var(--fai-accent-rgb),0.18)",
    borderRadius: 8,
    color: "#e0e8fb",
    fontFamily: "inherit",
    outline: "none",
  };

  return (
    <div className="space-y-8">
      {/* Depth input */}
      <div className="glass neon-border p-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">
          Target Depth
        </h2>
        <div className="flex gap-4 flex-wrap items-end">
          <div className="flex-1 min-w-[140px]">
            <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant block mb-2">
              Depth
            </label>
            <input
              type="number"
              min="0"
              max="330"
              step="0.5"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="w-full px-4 py-3 font-headline text-2xl font-bold fai-input"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant block mb-2">
              Unit
            </label>
            <div className="flex gap-2">
              {(["m", "ft", "msw"] as DepthUnit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className="px-4 py-3 font-label text-sm uppercase tracking-wider transition-colors"
                  style={{
                    background: unit === u ? "rgba(var(--fai-accent-rgb),0.15)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${unit === u ? "rgba(var(--fai-accent-rgb),0.5)" : "rgba(255,255,255,0.1)"}`,
                    borderRadius: 8,
                    color: unit === u ? "var(--fai-accent)" : "#a3abbd",
                  }}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lung volume inputs */}
      <div className="glass neon-border p-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-2">
          Lung Volume Parameters
        </h2>
        <p className="font-body text-xs text-on-surface-variant mb-6">
          Average adult: TLC 6.0 L, RV 1.5 L. Adjust for your physiology.
        </p>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant block mb-2">
              Total Lung Capacity (TLC) — litres
            </label>
            <input
              type="number"
              min="3"
              max="12"
              step="0.1"
              value={tlc}
              onChange={(e) => setTlc(e.target.value)}
              className="w-full px-4 py-3 fai-input"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant block mb-2">
              Residual Volume (RV) — litres
            </label>
            <input
              type="number"
              min="0.5"
              max="4"
              step="0.1"
              value={rv}
              onChange={(e) => setRv(e.target.value)}
              className="w-full px-4 py-3 fai-input"
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="glass neon-border p-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">
          Results at {result.metres} m
        </h2>

        {/* Depth conversions */}
        <div className="mb-8">
          <h3 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4">
            Depth Conversions
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Metres", value: `${result.metres} m` },
              { label: "Feet", value: `${result.feet} ft` },
              { label: "MSW", value: `${result.msw} msw` },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="p-4 text-center"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.05)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
                  borderRadius: 8,
                }}
              >
                <span className="font-headline text-2xl font-bold text-on-surface block">
                  {value}
                </span>
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pressure */}
        <div className="mb-8">
          <h3 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4">
            Absolute Pressure
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "ATM", value: `${result.atm}` },
              { label: "Bar", value: `${result.bar}` },
              { label: "PSI", value: `${result.psi}` },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="p-4 text-center"
                style={{
                  background: "rgba(123,97,255,0.06)",
                  border: "1px solid rgba(123,97,255,0.15)",
                  borderRadius: 8,
                }}
              >
                <span className="font-headline text-2xl font-bold text-on-surface block">
                  {value}
                </span>
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Lung volume */}
        <div className="mb-8">
          <h3 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4">
            Lung Volume at Depth (Boyle&apos;s Law)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className="p-4 text-center"
              style={{
                background: "rgba(255,149,0,0.06)",
                border: "1px solid rgba(255,149,0,0.15)",
                borderRadius: 8,
              }}
            >
              <span className="font-headline text-2xl font-bold text-on-surface block">
                {(result.lungFraction * 100).toFixed(1)}%
              </span>
              <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                Of Surface TLC
              </span>
            </div>
            <div
              className="p-4 text-center"
              style={{
                background: "rgba(255,149,0,0.06)",
                border: "1px solid rgba(255,149,0,0.15)",
                borderRadius: 8,
              }}
            >
              <span className="font-headline text-2xl font-bold text-on-surface block">
                {result.lungVolume} L
              </span>
              <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                Compressed Volume
              </span>
            </div>
            <div
              className="p-4 text-center"
              style={{
                background: result.bloodShift ? "rgba(var(--fai-accent-rgb),0.06)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${result.bloodShift ? "rgba(var(--fai-accent-rgb),0.2)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 8,
              }}
            >
              <span
                className="font-headline text-xl font-bold block"
                style={{ color: result.bloodShift ? "var(--fai-accent)" : "#a3abbd" }}
              >
                {result.bloodShift ? "Active" : "Not Active"}
              </span>
              <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                Blood Shift
              </span>
            </div>
          </div>
        </div>

        {/* Squeeze risk */}
        <div
          className="p-5 flex items-start gap-4"
          style={{
            background: `${RISK_COLORS[result.squezeRisk]}10`,
            border: `1px solid ${RISK_COLORS[result.squezeRisk]}30`,
            borderRadius: 10,
          }}
        >
          <span
            className="material-symbols-outlined text-2xl flex-shrink-0 mt-0.5"
            style={{ color: RISK_COLORS[result.squezeRisk] }}
          >
            {result.squezeRisk === "low" ? "check_circle" : "warning"}
          </span>
          <div>
            <span
              className="font-label text-xs uppercase tracking-widest block mb-1"
              style={{ color: RISK_COLORS[result.squezeRisk] }}
            >
              Squeeze Risk: {result.squezeRisk.toUpperCase()}
            </span>
            <p className="font-body text-sm text-on-surface-variant">
              {RISK_LABELS[result.squezeRisk]}
            </p>
            {result.squezeRisk !== "low" && (
              <p className="font-body text-xs text-on-surface-variant mt-2 opacity-70">
                Always dive with a trained buddy. Lung squeeze requires medical attention.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Depth reference table */}
      <div className="glass neon-border p-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">
          Depth Reference Table
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full font-body text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}>
                {["Depth (m)", "Pressure (ATM)", "Lung Volume", "Notes"].map((h) => (
                  <th
                    key={h}
                    className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-left pb-3 pr-4"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { d: 0, note: "Surface — full breath" },
                { d: 10, note: "AIDA 2★ minimum" },
                { d: 16, note: "AIDA 2★ cert requirement" },
                { d: 20, note: "AIDA 2★ recreational max" },
                { d: 24, note: "AIDA 3★ cert requirement" },
                { d: 30, note: "Blood shift activates" },
                { d: 40, note: "AIDA 4★ recreational max" },
              ].map(({ d, note }) => {
                const r = calcDepth(d, "m", tlcNum, rvNum);
                return (
                  <tr
                    key={d}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                      background: d === result.metres ? "rgba(var(--fai-accent-rgb),0.05)" : "transparent",
                    }}
                  >
                    <td className="py-3 pr-4 font-bold text-on-surface">{d} m</td>
                    <td className="py-3 pr-4 text-on-surface-variant">{r.atm} ATM</td>
                    <td className="py-3 pr-4 text-on-surface-variant">
                      {r.lungVolume} L ({(r.lungFraction * 100).toFixed(0)}%)
                    </td>
                    <td className="py-3 text-on-surface-variant text-xs">{note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
