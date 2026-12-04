#!/usr/bin/env node
/**
 * FAI asset smoke-test
 *
 * Checks that:
 *   1. All pages return HTTP 200
 *   2. Every /_next/static/ asset linked from the homepage returns HTTP 200
 *   3. The CSS bundle contains required custom classes
 *   4. Key page content strings are present
 *
 * Usage:
 *   node scripts/test-assets.mjs [base_url]
 *   node scripts/test-assets.mjs http://localhost:3000
 *   node scripts/test-assets.mjs https://freedivingindia.org
 */

const BASE = process.argv[2] ?? "http://localhost:3000";

// ── helpers ──────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function ok(label) {
  console.log(`  ✓  ${label}`);
  passed++;
}

function fail(label, detail = "") {
  console.error(`  ✗  ${label}${detail ? `  →  ${detail}` : ""}`);
  failed++;
}

async function get(url) {
  const res = await fetch(url, { redirect: "follow" });
  const text = await res.text();
  return { status: res.status, body: text };
}

// ── 1. Page status checks ────────────────────────────────────────────────────

const PAGES = [
  ["/", "Homepage"],
  ["/blog", "Blog index"],
  ["/directory", "Instructor directory"],
  ["/community/leaderboard", "Leaderboard"],
  ["/login", "Login"],
  ["/signup", "Signup"],
];

console.log(`\nFAI asset smoke-test  →  ${BASE}\n`);
console.log("── Page status ──────────────────────────────────────────────");

let homepageHtml = "";

for (const [path, label] of PAGES) {
  const url = BASE + path;
  try {
    const { status, body } = await get(url);
    if (status === 200) {
      ok(`${label}  (${url})`);
      if (path === "/") homepageHtml = body;
    } else {
      fail(`${label}  (${url})`, `HTTP ${status}`);
    }
  } catch (e) {
    fail(`${label}  (${url})`, e.message);
  }
}

// ── 2. Static asset checks ───────────────────────────────────────────────────

console.log("\n── Static assets ────────────────────────────────────────────");

// Extract all /_next/static/ URLs from the homepage HTML
const assetPattern = /["'](\/_next\/static\/[^"']+\.(?:css|js))["']/g;
const assets = new Set();
let m;
while ((m = assetPattern.exec(homepageHtml)) !== null) {
  assets.add(m[1]);
}

if (assets.size === 0) {
  fail("No /_next/static/ assets found in homepage HTML");
} else {
  console.log(`  Found ${assets.size} static asset references`);
  for (const asset of assets) {
    const url = BASE + asset;
    try {
      const { status, body } = await get(url);
      if (status === 200) {
        ok(asset);
      } else {
        fail(asset, `HTTP ${status}  body: ${body.slice(0, 60)}`);
      }
    } catch (e) {
      fail(asset, e.message);
    }
  }
}

// ── 3. CSS content checks ────────────────────────────────────────────────────

console.log("\n── CSS content ──────────────────────────────────────────────");

const cssUrls = [...assets].filter((a) => a.endsWith(".css"));

const REQUIRED_CSS = [
  { token: ".glass",      label: "Glass card class" },
  { token: ".btn-primary", label: "Primary button class" },
  { token: ".neon-border", label: "Neon border class" },
  { token: ".glow",       label: "Glow text class" },
  { token: "#060e1b",     label: "FAI ocean background colour" },
  { token: "backdrop-filter", label: "Backdrop-filter (glass effect)" },
  { token: "on-surface",  label: "Tailwind on-surface colour token" },
  { token: "font-headline",   label: "font-headline utility" },
];

if (cssUrls.length === 0) {
  fail("No CSS chunks found in homepage HTML");
} else {
  let cssBody = "";
  for (const cssUrl of cssUrls) {
    try {
      const { status, body } = await get(BASE + cssUrl);
      if (status === 200) cssBody += body;
    } catch {}
  }

  for (const { token, label } of REQUIRED_CSS) {
    if (cssBody.includes(token)) {
      ok(label);
    } else {
      fail(label, `token "${token}" not found in CSS`);
    }
  }
}

// ── 4. Homepage content checks ───────────────────────────────────────────────

console.log("\n── Homepage content ─────────────────────────────────────────");

const REQUIRED_CONTENT = [
  { token: "Freediving Association of India", label: "Site title" },
  { token: "Dive Deeper",                    label: "Hero tagline" },
  { token: "_next/static",                   label: "Next.js static asset reference" },
  { token: "__next_f",                       label: "Next.js RSC flight data" },
];

for (const { token, label } of REQUIRED_CONTENT) {
  if (homepageHtml.includes(token)) {
    ok(label);
  } else {
    fail(label, `"${token}" not in homepage HTML`);
  }
}

// ── Summary ──────────────────────────────────────────────────────────────────

console.log("\n─────────────────────────────────────────────────────────────");
console.log(`  ${passed} passed  /  ${failed} failed  /  ${passed + failed} total\n`);

if (failed > 0) {
  process.exit(1);
}
