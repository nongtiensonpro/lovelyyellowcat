// ui-gates.mjs — helper thuần cho các gate UI (test được, không I/O ngoài đường dẫn truyền vào).
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

/** Liệt kê đệ quy mọi file trong thư mục. */
export function listFiles(dir) {
  const acc = [];
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) acc.push(...listFiles(p));
    else acc.push(p);
  }
  return acc;
}

/** Đếm directive hydration trong toàn bộ file .astro của `srcRoot` (không chỉ src/pages). */
export function countHydration(srcRoot) {
  const hyd = { "client:load": 0, "client:idle": 0, "client:visible": 0, "client:only": 0 };
  // Duyệt trực tiếp srcRoot (giữ nguyên cấu trúc thư mục con bất kỳ)
  const walk = (d) => {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (name.endsWith(".astro")) {
        // bỏ comment để không đếm directive trong chú thích
        const text = readFileSync(p, "utf-8")
          .replace(/<!--[\s\S]*?-->/g, "")
          .replace(/^\s*\/\/[^\n]*/gm, "");
        for (const k of Object.keys(hyd)) {
          hyd[k] += (text.match(new RegExp(k.replace(":", "\\:"), "g")) || []).length;
        }
      }
    }
  };
  walk(srcRoot);
  return hyd;
}

/** Đếm file bundle JS/CSS trong thư mục build `_astro`. */
export function countBundleFiles(astroDir) {
  if (!existsSync(astroDir)) return { total: 0, js: 0, css: 0, other: 0 };
  let js = 0, css = 0, other = 0;
  for (const f of readdirSync(astroDir)) {
    const ext = extname(f);
    if (ext === ".js") js++;
    else if (ext === ".css") css++;
    else other++;
  }
  return { total: js + css, js, css, other };
}

/** Đếm file test `*.test.ts(x)` dưới thư mục tests. */
export function countTestFiles(testsDir) {
  let n = 0;
  for (const f of listFiles(testsDir)) if (/\.test\.tsx?$/.test(f)) n++;
  return n;
}
