// check-budgets.mjs — Phase 9 budget gate (ratchet). Chạy SAU khi build.
// Dùng: node scripts/check-budgets.mjs  → exit 1 nếu vượt budgets (artifacts/ui-budgets.json).
// v6: hydration quét TOÀN BỘ src/ (không chỉ src/pages) và kiểm bundle_files.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { countHydration, countBundleFiles, countTestFiles } from "./lib/ui-gates.mjs";

const root = process.cwd();
const budgetsPath = join(root, "artifacts/ui-budgets.json");
if (!existsSync(budgetsPath)) {
  console.error("Thiếu artifacts/ui-budgets.json — commit file policy ratchet vào repo (đừng gitignore artifacts/).");
  process.exit(1);
}
const budgets = JSON.parse(readFileSync(budgetsPath, "utf-8"));
const dir = join(root, "build/client/_astro");
if (!existsSync(dir)) { console.error("build/client/_astro không tồn tại — chạy npm run build trước."); process.exit(1); }

const files = readdirSync(dir).filter((f) => /\.(js|css)$/.test(f));
const js = files.filter((f) => f.endsWith(".js"));
const css = files.filter((f) => f.endsWith(".css"));
const size = (list) => list.reduce((a, f) => a + statSync(join(dir, f)).size, 0);
const jsTotal = size(js), cssTotal = size(css);
const largest = js.length ? Math.max(...js.map((f) => statSync(join(dir, f)).size)) : 0;

// hydration directives từ TOÀN BỘ src/ (pages + layouts + components + ui)
const hyd = countHydration(join(root, "src"));
const bundles = countBundleFiles(dir);

const failures = [];
const check = (name, actual, limit) => { const ok = actual <= limit; console.log(`${ok ? "✓" : "✗"} ${name}: ${actual} / ${limit}`); if (!ok) failures.push(name); };
const checkMin = (name, actual, limit) => { const ok = actual >= limit; console.log(`${ok ? "✓" : "✗"} ${name}: ${actual} / >= ${limit}`); if (!ok) failures.push(name); };
const checkExact = (name, actual, limit) => { const ok = actual === limit; console.log(`${ok ? "✓" : "✗"} ${name}: ${actual} / ${limit}`); if (!ok) failures.push(name); };

check("js_total_bytes", jsTotal, budgets.js_total_bytes);
check("js_largest_chunk_bytes", largest, budgets.js_largest_chunk_bytes);
check("css_total_bytes", cssTotal, budgets.css_total_bytes);
for (const [k, v] of Object.entries(budgets.hydration)) check(`hydration ${k}`, hyd[k] ?? 0, v);
if (typeof budgets.bundle_files === "number") check("bundle_files", bundles.total, budgets.bundle_files);

const testFiles = countTestFiles(join(root, "tests"));
checkMin("test_files", testFiles, budgets.test_files_min ?? 20);
if (failures.length > 0) {
  console.error("BUDGET FAIL:", failures.join(", "));
  process.exit(1);
} else {
  console.log("BUDGET OK");
}
