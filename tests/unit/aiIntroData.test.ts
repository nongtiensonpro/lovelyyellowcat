import { describe, it, expect } from "vitest";
import {
  resolveAiGate,
  shouldMountChat,
  previewRequested,
  startRequested,
  GATE_COPY,
  AI_INTRO_STATS,
  AI_BOOT_LOG,
  PERSONA_BRIEFS,
  ONBOARD_STEPS,
  SECURITY_LAYERS,
  AI_SCOPE,
  AI_FAQ,
  finalCtaFor,
} from "../../src/components/ai/aiIntroData";
import { PERSONAS } from "../../src/components/ai/aiPersonaData";

describe("resolveAiGate", () => {
  it("khách chưa đăng nhập → signed-out dù hasKey thế nào", () => {
    expect(resolveAiGate({ signedIn: false, hasKey: false })).toBe("signed-out");
    expect(resolveAiGate({ signedIn: false, hasKey: true })).toBe("signed-out");
    expect(resolveAiGate({ signedIn: false, hasKey: null })).toBe("signed-out");
  });

  it("đã đăng nhập nhưng chưa có khóa → first-run", () => {
    expect(resolveAiGate({ signedIn: true, hasKey: false })).toBe("first-run");
  });

  it("đã đăng nhập và có khóa → ready", () => {
    expect(resolveAiGate({ signedIn: true, hasKey: true })).toBe("ready");
  });

  it("hasKey null (bảng chưa migrate / query lỗi) → ready, không chặn oan", () => {
    expect(resolveAiGate({ signedIn: true, hasKey: null })).toBe("ready");
  });

  it("banned thắng mọi trạng thái khác", () => {
    expect(resolveAiGate({ signedIn: true, hasKey: true, isBanned: true })).toBe("banned");
    expect(resolveAiGate({ signedIn: false, hasKey: false, isBanned: true })).toBe("banned");
  });
});

describe("shouldMountChat", () => {
  it("chỉ mount khi ready và không xem preview", () => {
    expect(shouldMountChat("ready")).toBe(true);
    expect(shouldMountChat("ready", { preview: true })).toBe(false);
  });

  it("first-run chỉ mount khi có ?start=1", () => {
    expect(shouldMountChat("first-run")).toBe(false);
    expect(shouldMountChat("first-run", { start: true })).toBe(true);
    expect(shouldMountChat("first-run", { start: true, preview: true })).toBe(false);
  });

  it("signed-out và banned không bao giờ mount trạm chat", () => {
    for (const gate of ["signed-out", "banned"] as const) {
      expect(shouldMountChat(gate)).toBe(false);
      expect(shouldMountChat(gate, { start: true })).toBe(false);
    }
  });
});

describe("previewRequested / startRequested", () => {
  it("nhận đúng tham số trên URL object và string", () => {
    expect(previewRequested(new URL("https://x.test/ai?preview=1"))).toBe(true);
    expect(previewRequested("/ai?preview=1")).toBe(true);
    expect(previewRequested("https://x.test/ai?preview=true")).toBe(true);
    expect(previewRequested("https://x.test/ai?preview=0")).toBe(false);
    expect(previewRequested("https://x.test/ai")).toBe(false);
    expect(startRequested("/ai?start=1")).toBe(true);
    expect(startRequested("/ai?start=0")).toBe(false);
  });

  it("không nổ với URL rác", () => {
    expect(previewRequested("://bad url")).toBe(false);
    expect(startRequested("")).toBe(false);
  });
});

describe("GATE_COPY", () => {
  it("có đủ 4 cổng, CTA có href và note", () => {
    for (const gate of ["signed-out", "first-run", "ready", "banned"] as const) {
      const copy = GATE_COPY[gate];
      expect(copy.eyebrow).toBeTruthy();
      expect(copy.title).toBeTruthy();
      expect(copy.lede.length).toBeGreaterThan(60);
      expect(copy.primary.label).toBeTruthy();
      expect(copy.primary.href).toBeTruthy();
      expect(copy.primary.note).toBeTruthy();
      expect(copy.secondary.href).toBeTruthy();
    }
  });

  it("người chưa đăng nhập được đưa qua /login kèm next=/ai", () => {
    expect(GATE_COPY["signed-out"].primary.href).toBe("/login?next=%2Fai");
  });

  it("first-run trỏ tới onboarding, ready trỏ tới trạm và preview", () => {
    expect(GATE_COPY["first-run"].primary.href).toBe("/ai?start=1");
    expect(GATE_COPY.ready.primary.href).toBe("/ai");
    expect(GATE_COPY.ready.secondary.href).toBe("/ai?preview=1");
  });

  it("không CTA nào trỏ /api/auth/signin trực tiếp (phải qua trang đồng ý)", () => {
    for (const gate of ["signed-out", "first-run", "ready", "banned"] as const) {
      expect(GATE_COPY[gate].primary.href).not.toContain("/api/auth/signin");
      expect(GATE_COPY[gate].secondary.href).not.toContain("/api/auth/signin");
    }
  });
});

describe("nội dung trang", () => {
  it("persona briefs phủ đúng bộ PERSONAS và mỗi persona có 3 câu mẫu", () => {
    expect(PERSONA_BRIEFS).toHaveLength(PERSONAS.length);
    expect(PERSONA_BRIEFS.map((p) => p.id).sort()).toEqual(PERSONAS.map((p) => p.id).sort());
    for (const brief of PERSONA_BRIEFS) {
      expect(brief.starters).toHaveLength(3);
      expect(brief.desc).toBeTruthy();
    }
  });

  it("log BIOS có trạng thái, không rỗng", () => {
    expect(AI_BOOT_LOG.length).toBeGreaterThanOrEqual(4);
    for (const line of AI_BOOT_LOG) {
      expect(line.tag).toBeTruthy();
      expect(line.text).toBeTruthy();
      expect(line.status).toBeTruthy();
    }
  });

  it("4 chỉ số hero và 4 lớp bảo mật + 3 bước onboarding", () => {
    expect(AI_INTRO_STATS).toHaveLength(4);
    expect(SECURITY_LAYERS).toHaveLength(4);
    expect(ONBOARD_STEPS.map((s) => s.number)).toEqual(["01", "02", "03"]);
    expect(SECURITY_LAYERS.map((l) => l.layer)).toEqual(["LAYER 01", "LAYER 02", "LAYER 03", "LAYER 04"]);
  });

  it("AI_SCOPE có cả hai cột và không hứa 'AI biết mọi thứ'", () => {
    expect(AI_SCOPE.knows.length).toBeGreaterThan(0);
    expect(AI_SCOPE.notKnows.length).toBeGreaterThan(0);
    expect(AI_SCOPE.notKnows.join(" ")).toMatch(/mật khẩu/i);
  });

  it("FAQ đủ 5 câu, câu trả lời có nội dung thật", () => {
    expect(AI_FAQ).toHaveLength(5);
    for (const item of AI_FAQ) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.answer.length).toBeGreaterThan(80);
    }
  });
});

describe("finalCtaFor", () => {
  it("mỗi cổng có CTA riêng, đúng đích", () => {
    expect(finalCtaFor("signed-out").href).toBe("/login?next=%2Fai");
    expect(finalCtaFor("first-run").href).toBe("/ai?start=1");
    expect(finalCtaFor("ready").href).toBe("/ai");
    expect(finalCtaFor("banned").href).toBe("/");
    for (const gate of ["signed-out", "first-run", "ready", "banned"] as const) {
      expect(finalCtaFor(gate).heading).toBeTruthy();
      expect(finalCtaFor(gate).body.length).toBeGreaterThan(40);
    }
  });
});
