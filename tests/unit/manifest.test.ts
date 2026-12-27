import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "..", "..");
const PUBLIC = join(ROOT, "public");

describe("PWA manifest + budget artifacts (v6 Phase 7)", () => {
  it("manifest.webmanifest hợp lệ và icon tồn tại", () => {
    const manifest = JSON.parse(readFileSync(join(PUBLIC, "manifest.webmanifest"), "utf8"));
    expect(manifest.name).toContain("LovelyYellowCat");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toBe("#0b001a");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of manifest.icons) {
      expect(existsSync(join(PUBLIC, icon.src.replace(/^\//, ""))), `icon ${icon.src} tồn tại`).toBe(true);
    }
  });

  it("og-image mặc định là asset nội bộ", () => {
    expect(existsSync(join(PUBLIC, "og-default.svg"))).toBe(true);
    const layout = readFileSync(join(ROOT, "src", "layouts", "BaseLayout.astro"), "utf8");
    expect(layout).toContain("/og-default.svg");
    expect(layout).not.toContain("images.unsplash.com/photo-1508739773434");
  });

  it("ui-budgets đã ratchet CSS về 226.000 B và hydration 0/2/16", () => {
    const b = JSON.parse(readFileSync(join(ROOT, "artifacts", "ui-budgets.json"), "utf8"));
    expect(b.css_total_bytes).toBe(226000);
    expect(b.hydration["client:load"]).toBe(0);
    expect(b.hydration["client:idle"]).toBe(2);
    expect(b.hydration["client:visible"]).toBe(16);
  });

  it("CI deploy.yml có gate check:design", () => {
    const yml = readFileSync(join(ROOT, ".github", "workflows", "deploy.yml"), "utf8");
    expect(yml).toContain("npm run check:design");
  });
});
