// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";

describe("preferenceStore v2 migration (v6 Phase 2)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it("migrate vapor_crt_mode + hero-video-paused khi chưa có lyc_prefs_v1", async () => {
    localStorage.setItem("vapor_crt_mode", "enabled");
    localStorage.setItem("hero-video-paused", "video");
    const mod = await import("../../src/ui/services/preferenceStore");
    mod.hydratePreferences();
    const p = mod.getPreferences();
    expect(p.uiMode).toBe("catalog"); // v6 mặc định êm hơn cho người dùng cũ
    expect(p.heroMode).toBe("video");
    expect(localStorage.getItem("lyc_prefs_v1")).toContain('"schema":2');
  });

  it("đọc schema v1 cũ (thiếu heroMode) vẫn giữ default canvas", async () => {
    localStorage.setItem(
      "lyc_prefs_v1",
      JSON.stringify({ schema: 1, prefs: { uiMode: "crt", motion: "system", sound: true, density: "cozy", fontScale: 1, reducedData: false } }),
    );
    const mod = await import("../../src/ui/services/preferenceStore");
    mod.hydratePreferences();
    const p = mod.getPreferences();
    expect(p.uiMode).toBe("crt");
    expect(p.heroMode).toBe("canvas");
    expect(p.sound).toBe(true);
  });

  it("setHeroMode + setUiMode(access) cập nhật đúng state", async () => {
    const mod = await import("../../src/ui/services/preferenceStore");
    mod.setHeroMode("off");
    expect(mod.getPreferences().heroMode).toBe("off");
    const p = mod.setUiMode("access");
    expect(p.uiMode).toBe("access");
    expect(p.motion).toBe("off");
    expect(p.sound).toBe(false);
    expect(p.fontScale).toBeGreaterThanOrEqual(1.15);
  });
});
