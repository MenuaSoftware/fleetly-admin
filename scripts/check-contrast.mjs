// WCAG AA check of the panel's colour tokens (docs/design.md in ../fleetly).
// Reads src/app/globals.css, so a token change that hurts legibility fails CI.
//   node scripts/check-contrast.mjs
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No ${selector} block in globals.css`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [text, background, minimum]: 4.5 for text, 3 for hints and large UI.
const PAIRS = [
  ["ink", "paper", 4.5],
  ["ink", "wash", 4.5],
  ["ink-2", "paper", 4.5],
  ["ink-2", "wash", 4.5],
  ["ink-2", "sunken", 4.5],
  ["ink-3", "paper", 3],
  ["brand", "paper", 4.5],
  ["brand", "brand-soft", 4.5],
  ["brand-ink", "brand", 4.5],
  ["ok", "ok-bg", 4.5],
  ["warn", "warn-bg", 4.5],
  ["bad", "bad-bg", 4.5],
  ["info", "info-bg", 4.5],
  ["on-night", "night", 4.5],
  ["on-night-2", "night", 4.5],
  ["on-night-2", "graphite", 4.5],
];

const light = block(":root");
const dark = { ...light, ...block(".dark") };
let failed = 0;
for (const [name, tokens] of [["light", light], ["dark", dark]]) {
  for (const [fg, bg, min] of PAIRS) {
    if (!tokens[fg] || !tokens[bg]) {
      console.log(`${name}: --${fg} or --${bg} missing`);
      failed++;
      continue;
    }
    const r = ratio(tokens[fg], tokens[bg]);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(5)} --${fg} on --${bg}: ${r.toFixed(2)} (needs ${min})`);
  }
}
if (failed) {
  console.error(`\n${failed} pair(s) below WCAG AA.`);
  process.exit(1);
}
