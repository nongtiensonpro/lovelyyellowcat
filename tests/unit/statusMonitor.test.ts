import { describe, it, expect } from "vitest";
import {
  STATUS_CONFIG,
  STATUS_MAP,
  SIGNAL_BARS,
  statusVisual,
  findComponentStatus,
  computeOverall,
  type StatusComponent,
} from "../../src/lib/statusMonitor";

const comps: StatusComponent[] = [
  { id: "1", name: "Database - ap-southeast-1", status: "operational", group: false, group_id: null },
  { id: "2", name: "Auth - ap-southeast-1", status: "degraded_performance", group: false, group_id: null },
  { id: "3", name: "Workers", status: "operational", group: false, group_id: null },
  { id: "4", name: "CDN", status: "major_outage", group: false, group_id: null },
  { id: "5", name: "Group", status: "operational", group: true, group_id: null },
];

describe("statusMonitor logic (trang /status)", () => {
  it("STATUS_MAP phủ đủ 7 trạng thái và bars ≤ SIGNAL_BARS", () => {
    for (const key of [
      "operational",
      "degraded_performance",
      "partial_outage",
      "major_outage",
      "under_maintenance",
      "unknown",
      "error",
    ]) {
      expect(STATUS_MAP[key], key).toBeTruthy();
      expect(STATUS_MAP[key].bars).toBeGreaterThan(0);
      expect(STATUS_MAP[key].bars).toBeLessThanOrEqual(SIGNAL_BARS);
    }
    // màu là CSS variable (không hex)
    expect(STATUS_MAP.operational.dot).toContain("var(--color-");
    expect(statusVisual("không-tồn-tại").label).toBe("N/A");
  });

  it("findComponentStatus khớp component thật, bỏ qua group, có fallback", () => {
    const supabaseDb = STATUS_CONFIG.supabase.services["supabase-db"];
    expect(findComponentStatus(comps, supabaseDb.match, supabaseDb.fallbackMatch)).toBe("operational");
    const auth = STATUS_CONFIG.supabase.services["supabase-auth"];
    expect(findComponentStatus(comps, auth.match, auth.fallbackMatch)).toBe("degraded_performance");
    const cf = STATUS_CONFIG.cloudflare.services["cloudflare-workers"];
    expect(findComponentStatus(comps, cf.match, cf.fallbackMatch)).toBe("operational");
    const cdn = STATUS_CONFIG.cloudinary.services["cloudinary-cdn"];
    expect(findComponentStatus(comps, cdn.match, cdn.fallbackMatch)).toBe("major_outage");
    // fallback: tên không khớp match chính nhưng khớp fallback
    const fb = findComponentStatus(
      [{ id: "x", name: "Singapore DB", status: "operational", group: false, group_id: null }],
      () => false,
      () => true,
    );
    expect(fb).toBe("operational");
    expect(findComponentStatus(comps, () => false)).toBe("unknown");
  });

  it("computeOverall: ok / degraded / outage / error / unknown", () => {
    expect(computeOverall(["ONLINE", "ONLINE", "ONLINE", "ONLINE", "EXT ↗"]).level).toBe("ok");
    expect(computeOverall(["ONLINE", "DEGRADED", "ONLINE", "ONLINE"]).level).toBe("degraded");
    expect(computeOverall(["ONLINE", "PARTIAL", "ONLINE", "ONLINE"]).level).toBe("outage");
    expect(computeOverall(["ERROR", "ERROR"]).level).toBe("error");
    expect(computeOverall(["CHECK...", "EXT ↗", "N/A"]).level).toBe("unknown");
    const ok = computeOverall(["ONLINE", "ONLINE", "ONLINE", "ONLINE"]);
    expect(ok.checked).toBe(4);
    expect(ok.badge).toBe("ALL OK");
    expect(ok.summary).toContain("Hoạt động tốt");
  });
});
