import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "..", "..");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) acc.push(...walk(p));
    else acc.push(p);
  }
  return acc;
}

describe("Font policy tự chủ (ADR-0005 D3)", () => {
  it("không còn tham chiếu Google Fonts CDN trong src/ (trừ API Gemini)", () => {
    const hits = walk(join(ROOT, "src"))
      .filter((f: string) => /\.(astro|tsx?|css)$/.test(f))
      .filter((f: string) => !f.includes(join("pages", "api")))
      .filter((f: string) => /fonts\.googleapis\.com|fonts\.gstatic\.com/.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("fonts.css có subset vietnamese và file woff2 tồn tại", () => {
    const css = readFileSync(join(ROOT, "src", "styles", "fonts.css"), "utf8");
    expect(css).toContain("vietnamese");
    expect(css).toContain("/fonts/jetbrains-mono-latin-400.woff2");
    expect(css).toContain("font-weight: 400 700;"); // variable font: 1 file/subset
    const files = [...css.matchAll(/url\("(\/fonts\/[^"]+)"\)/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThanOrEqual(3);
    for (const f of files) {
      expect(existsSync(join(ROOT, "public", f.replace(/^\//, ""))), `${f} tồn tại`).toBe(true);
    }
  });

  it("AppShell preload font nội bộ, không link Google Fonts", () => {
    const shell = readFileSync(join(ROOT, "src", "ui", "shell", "AppShell.astro"), "utf8");
    expect(shell).toContain("FM_FONT_PRELOADS");
    expect(shell).not.toContain("fonts.googleapis.com");
    const fonts = readFileSync(join(ROOT, "src", "ui", "shell", "fonts.ts"), "utf8");
    expect(fonts).not.toContain("fonts.googleapis.com");
  });
});
