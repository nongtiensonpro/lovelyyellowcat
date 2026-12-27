import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { countHydration, countBundleFiles, countTestFiles } from "../../scripts/lib/ui-gates.mjs";

describe("ui-gates helper (ADR-0005)", () => {
  it("countHydration quét toàn bộ src/, không chỉ src/pages", () => {
    const root = mkdtempSync(join(tmpdir(), "lyc-gates-"));
    try {
      mkdirSync(join(root, "pages"), { recursive: true });
      mkdirSync(join(root, "components"), { recursive: true });
      writeFileSync(join(root, "pages", "a.astro"), '<A client:load /><B client:visible />\n// comment client:idle should not count');
      writeFileSync(join(root, "components", "Header.astro"), '<S client:load /><S client:load /><N client:idle />');
      const h = countHydration(root);
      expect(h["client:load"]).toBe(3);
      expect(h["client:visible"]).toBe(1);
      expect(h["client:idle"]).toBe(1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("countBundleFiles đếm đúng js/css/khác", () => {
    const root = mkdtempSync(join(tmpdir(), "lyc-bundle-"));
    try {
      writeFileSync(join(root, "a.js"), "");
      writeFileSync(join(root, "b.css"), "");
      writeFileSync(join(root, "c.map"), "");
      const c = countBundleFiles(root);
      expect(c.total).toBe(2);
      expect(c.js).toBe(1);
      expect(c.css).toBe(1);
      expect(c.other).toBe(1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("countTestFiles chỉ đếm *.test.ts(x) đệ quy", () => {
    const root = mkdtempSync(join(tmpdir(), "lyc-tests-"));
    try {
      mkdirSync(join(root, "unit", "nested"), { recursive: true });
      writeFileSync(join(root, "unit", "a.test.ts"), "");
      writeFileSync(join(root, "unit", "nested", "b.test.tsx"), "");
      writeFileSync(join(root, "unit", "helper.ts"), "");
      expect(countTestFiles(root)).toBe(2);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
