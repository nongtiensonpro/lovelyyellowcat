#!/usr/bin/env node
// check-design-system.mjs — v6 gate (ADR-0005):
//   1) Mọi var(--x) trong src/ phải có khai báo --x: (trừ allowlist động như --glow-color)
//   2) Hex trong khối <style> của .astro không được tăng so với baseline artifacts/ui-design.json
//   3) Contrast các cặp semantic chính (3 mode) đạt ngưỡng; số cặp fail không được tăng
// Dùng: node scripts/check-design-system.mjs [--update]  (--update ghi baseline sau khi migrate xong)
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const BASELINE = join(ROOT, "artifacts", "ui-design.json");
const UPDATE = process.argv.includes("--update");

// Biến động do inline style/JS set lúc runtime — hợp lệ dù không có khai báo tĩnh.
const DYNAMIC_VARS = new Set(["--glow-color", "--user-font-scale"]);
// Biến do Tailwind cung cấp (không khai báo trong src)
const EXTERNAL_VARS = new Set(["--font-mono", "--font-sans", "--font-serif"]);

function listFiles(dir) {
  const acc = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) acc.push(...listFiles(p));
    else acc.push(p);
  }
  return acc;
}

const files = listFiles(SRC).filter((f) => [".css", ".astro", ".tsx", ".ts"].includes(extname(f)));
const declared = new Set();
const used = new Map(); // var -> [files]
const styleHex = [];

for (const f of files) {
  const rel = relative(ROOT, f).replaceAll("\\", "/");
  let text = readFileSync(f, "utf8");
  // bỏ comment để không bắt nhầm var(...) trong chú thích
  text = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/[^\n]*/gm, "").replace(/<!--[\s\S]*?-->/g, "");
  if (extname(f) === ".css") {
    for (const m of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) declared.add(m[1]);
  }
  if (extname(f) === ".astro") {
    // Khai báo --x trong <style> và trong style="" / JS setProperty
    for (const m of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) declared.add(m[1]);
    for (const m of text.matchAll(/setProperty\(\s*["'](--[a-zA-Z0-9_-]+)["']/g)) declared.add(m[1]);
    const rawForStyle = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const block of rawForStyle.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) || []) {
      const hexes = block.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
      if (hexes.length) styleHex.push({ file: rel, hex: hexes.length });
    }
  }
  for (const m of text.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) {
    const v = m[1];
    if (!used.has(v)) used.set(v, new Set());
    used.get(v).add(rel);
  }
}

const ALLOW_UNDEFINED = new Set([...DYNAMIC_VARS, ...EXTERNAL_VARS]);
const undefinedVars = [...used.entries()]
  .filter(([v]) => !declared.has(v) && !ALLOW_UNDEFINED.has(v))
  .map(([v, set]) => ({ name: v, files: [...set].sort() }))
  .sort((a, b) => a.name.localeCompare(b.name));

const totalStyleHex = styleHex.reduce((a, b) => a + b.hex, 0);

// ── contrast semantic ──
const primitives = JSON.parse(readFileSync(join(SRC, "ui", "tokens", "primitives.json"), "utf8"));
const semantic = JSON.parse(readFileSync(join(SRC, "ui", "tokens", "semantic.json"), "utf8"));
const hexToRgb = (hex) => {
  let h = String(hex || "").replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
const colorVal = (name) => {
  const def = primitives.color?.[name];
  return def ? (def.$value ?? def.value) : undefined;
};
const PAIRS = [
  ["content-primary", "surface-page", 4.5],
  ["content-primary", "surface-panel", 4.5],
  ["content-secondary", "surface-panel", 4.5],
  ["content-muted", "surface-panel", 4.5],
  ["content-muted", "surface-page", 4.5],
  ["content-on-win", "surface-win", 7.0],
  ["chrome-titletext", "chrome-titlebar", 4.5],
  ["interactive-accent", "surface-page", 4.5],
  ["interactive-info", "surface-page", 4.5],
];
const contrastFailures = [];
for (const [fgRole, bgRole, min] of PAIRS) {
  for (const mode of semantic.modes) {
    const fg = colorVal(semantic.roles?.[fgRole]?.[mode]);
    const bg = colorVal(semantic.roles?.[bgRole]?.[mode]);
    if (!fg || !bg) { contrastFailures.push({ pair: `${fgRole}/${bgRole}`, mode, ratio: 0, min, missing: true }); continue; }
    const r = ratio(hexToRgb(fg), hexToRgb(bg));
    if (r < min) contrastFailures.push({ pair: `${fgRole}/${bgRole}`, mode, ratio: +r.toFixed(2), min });
  }
}

const report = {
  schema: "lyc.ui-design/1",
  note: "Baseline nợ design-system v6. --update để ghi lại sau khi migrate; gate fail nếu số nợ tăng.",
  undefinedVars,
  styleHex: { total: totalStyleHex, files: styleHex },
  contrastFailures,
};

if (UPDATE) {
  writeFileSync(BASELINE, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log(`check:design — đã ghi baseline ${relative(ROOT, BASELINE)}`);
  console.log(`  undefined vars: ${undefinedVars.length}, style hex: ${totalStyleHex}, contrast fail: ${contrastFailures.length}`);
  process.exit(0);
}

let prev = null;
try { prev = JSON.parse(readFileSync(BASELINE, "utf8")); } catch { /* chưa có baseline */ }
const failures = [];
if (prev) {
  const prevVars = new Set((prev.undefinedVars || []).map((v) => v.name));
  const newVars = undefinedVars.filter((v) => !prevVars.has(v.name));
  const fixedVars = [...prevVars].filter((v) => !undefinedVars.some((u) => u.name === v));
  if (newVars.length) failures.push(`biến CSS chưa định nghĩa mới: ${newVars.map((v) => v.name).join(", ")}`);
  if (totalStyleHex > (prev.styleHex?.total ?? 0)) failures.push(`hex trong <style> tăng ${prev.styleHex?.total} -> ${totalStyleHex}`);
  const prevFail = new Set((prev.contrastFailures || []).map((c) => `${c.pair}|${c.mode}`));
  const newFail = contrastFailures.filter((c) => !prevFail.has(`${c.pair}|${c.mode}`));
  if (newFail.length) failures.push(`contrast fail mới: ${newFail.map((c) => `${c.pair}[${c.mode}] ${c.ratio}`).join(", ")}`);
  if (fixedVars.length) console.log(`check:design — đã sửa ${fixedVars.length} biến nợ cũ; hãy chạy --update để hạ baseline.`);
} else {
  console.log("check:design — chưa có baseline (chạy --update để tạo).");
}

console.log(`check:design — biến chưa định nghĩa: ${undefinedVars.length}${undefinedVars.length ? " (" + undefinedVars.map((v) => v.name).join(", ") + ")" : ""}`);
console.log(`check:design — hex trong <style>: ${totalStyleHex} (${styleHex.map((s) => s.file.split("/").pop() + ":" + s.hex).join(", ") || "không có"})`);
console.log(`check:design — contrast fail: ${contrastFailures.length}${contrastFailures.length ? " (" + contrastFailures.map((c) => `${c.pair}[${c.mode}]=${c.ratio}`).join(", ") + ")" : ""}`);

if (failures.length) {
  console.error("DESIGN-SYSTEM FAIL:\n  - " + failures.join("\n  - "));
  process.exit(1);
}
console.log("DESIGN-SYSTEM OK");
