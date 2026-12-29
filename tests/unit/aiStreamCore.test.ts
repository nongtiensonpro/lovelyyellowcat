import { describe, it, expect } from "vitest";
import {
  mergeModelUsage, formatGeminiContents, modelsToTryFor,
  isLocationError, isPolicyError, isPolicyFinishReason, isRecoverableStreamFailure,
  parseSseLine, splitSseBuffer, buildContinuationContents, clampTemperature,
  CLIENT_MAX_OUTPUT_TOKENS, CLIENT_MAX_CONTINUATIONS,
  MODEL_COOLDOWN_MS, isOverloadError, isQuotaError, isAuthErrorStatus,
  isRetryableModelFailure, orderModelsByCooldown, modelFailureReply,
} from "../../src/components/ai/aiStreamCore";

describe("mergeModelUsage", () => {
  it("cả 2 undefined → undefined", () => {
    expect(mergeModelUsage(undefined, undefined)).toBeUndefined();
  });
  it("sum đúng từng field", () => {
    const r = mergeModelUsage(
      { promptTokenCount: 10, totalTokenCount: 20 },
      { promptTokenCount: 5, candidatesTokenCount: 8, totalTokenCount: 13 }
    );
    expect(r?.promptTokenCount).toBe(15);
    expect(r?.candidatesTokenCount).toBe(8);
    expect(r?.totalTokenCount).toBe(33);
  });
});

describe("formatGeminiContents", () => {
  it("cắt context MAX và bắt đầu từ user đầu tiên", () => {
    const msgs = [
      { role: "model", content: "greeting" },
      { role: "user", content: "q1" },
      { role: "model", content: "a1" },
      { role: "user", content: "q2" },
    ];
    const r = formatGeminiContents(msgs);
    expect(r[0].role).toBe("user");
    expect(r[0].parts[0].text).toBe("q1");
  });
  it("bỏ message rỗng", () => {
    const r = formatGeminiContents([
      { role: "user", content: "   " },
      { role: "user", content: "hi" },
    ]);
    expect(r).toHaveLength(1);
  });
});

describe("modelsToTryFor", () => {
  const order = ["m1", "m2", "m3"];
  it("auto → toàn bộ order", () => {
    expect(modelsToTryFor("auto", true, order)).toEqual(order);
  });
  it("model cụ thể + fallback → model trước, phần còn lại theo order", () => {
    expect(modelsToTryFor("m2", true, order)).toEqual(["m2", "m1", "m3"]);
  });
  it("model cụ thể không fallback → chỉ model đó", () => {
    expect(modelsToTryFor("m2", false, order)).toEqual(["m2"]);
  });
});

describe("error classifiers", () => {
  it("location", () => {
    expect(isLocationError("User location is not supported")).toBe(true);
    expect(isLocationError("quota exceeded")).toBe(false);
  });
  it("policy", () => {
    expect(isPolicyError("content blocked by safety")).toBe(true);
    expect(isPolicyFinishReason("SAFETY")).toBe(true);
    expect(isPolicyFinishReason("STOP")).toBe(false);
  });
  it("recoverable: network ok, quota/policy/location không retry", () => {
    expect(isRecoverableStreamFailure("network error")).toBe(true);
    expect(isRecoverableStreamFailure("Quota exceeded")).toBe(false);
    expect(isRecoverableStreamFailure("blocked by policy")).toBe(false);
    expect(isRecoverableStreamFailure("User location is not supported")).toBe(false);
  });
});

describe("parseSseLine", () => {
  it("data: text chunk", () => {
    const r = parseSseLine('data: {"candidates":[{"content":{"parts":[{"text":"Xin"}]}}]}');
    expect(r.text).toBe("Xin");
    expect(r.parseErrors).toBe(0);
  });
  it("data: [DONE]", () => {
    expect(parseSseLine("data: [DONE]").doneMarker).toBe(true);
  });
  it("usage metadata", () => {
    const r = parseSseLine('data: {"usageMetadata":{"totalTokenCount":42}}');
    expect(r.usage?.totalTokenCount).toBe(42);
  });
  it("finishReason", () => {
    const r = parseSseLine('data: {"candidates":[{"finishReason":"STOP"}]}');
    expect(r.finishReason).toBe("STOP");
  });
  it("error trong stream", () => {
    const r = parseSseLine('data: {"error":{"message":"boom"}}');
    expect(r.error).toBe("boom");
  });
  it("JSON hỏng → parseErrors=1, không throw", () => {
    const r = parseSseLine("data: {broken");
    expect(r.parseErrors).toBe(1);
  });
  it("dòng không phải data → empty", () => {
    const r = parseSseLine("event: ping");
    expect(r.text).toBe("");
    expect(r.parseErrors).toBe(0);
  });
});

describe("splitSseBuffer", () => {
  it("tách dòng hoàn chỉnh, giữ remainder", () => {
    const r = splitSseBuffer("", 'data: a\ndata: b\ndata: c');
    expect(r.lines).toEqual(["data: a", "data: b"]);
    expect(r.rest).toBe("data: c");
  });
  it("buffer dở + chunk mới", () => {
    const r = splitSseBuffer("data: a", "\ndata: b\n");
    expect(r.lines).toEqual(["data: a", "data: b"]);
    expect(r.rest).toBe("");
  });
});

describe("buildContinuationContents", () => {
  it("nối partial (role model) + user prompt", () => {
    const base = [{ role: "user", parts: [{ text: "q" }] }];
    const r = buildContinuationContents(base, "partial...");
    expect(r).toHaveLength(3);
    expect(r[1].role).toBe("model");
    expect(r[1].parts[0].text).toBe("partial...");
    expect(r[2].role).toBe("user");
    expect(r[2].parts[0].text).toContain("tiếp tục");
  });
});

describe("clampTemperature", () => {
  it("clamp [0.1, 1.0]", () => {
    expect(clampTemperature(0)).toBe(0.1);
    expect(clampTemperature(5)).toBe(1.0);
    expect(clampTemperature(0.7)).toBe(0.7);
  });
  it("NaN → 0.7", () => {
    expect(clampTemperature(NaN)).toBe(0.7);
  });
});

describe("constants", () => {
  it("giá trị khớp bản cũ", () => {
    expect(CLIENT_MAX_OUTPUT_TOKENS).toBe(4096);
    expect(CLIENT_MAX_CONTINUATIONS).toBe(2);
  });
});

describe("overload 503 / cooldown model", () => {
  it("isOverloadError nhận 503 và thông điệp high demand", () => {
    expect(isOverloadError(503, "This model is currently experiencing high demand.")).toBe(true);
    expect(isOverloadError(0, "UNAVAILABLE: overloaded")).toBe(true);
    expect(isOverloadError(429, "RESOURCE_EXHAUSTED quota")).toBe(false);
    expect(isOverloadError(200, "ok")).toBe(false);
  });
  it("isQuotaError / isAuthErrorStatus", () => {
    expect(isQuotaError(429, "")).toBe(true);
    expect(isQuotaError(400, "rate limit exceeded")).toBe(true);
    expect(isQuotaError(503, "high demand")).toBe(false);
    expect(isAuthErrorStatus(401)).toBe(true);
    expect(isAuthErrorStatus(403)).toBe(true);
    expect(isAuthErrorStatus(503)).toBe(false);
  });
  it("isRetryableModelFailure chỉ retry lỗi mạng/stream tạm thời", () => {
    expect(isRetryableModelFailure(503, "UNAVAILABLE")).toBe(false);
    expect(isRetryableModelFailure(429, "RESOURCE_EXHAUSTED")).toBe(false);
    expect(isRetryableModelFailure(401, "")).toBe(false);
    expect(isRetryableModelFailure(404, "")).toBe(false);
    expect(isRetryableModelFailure(500, "internal")).toBe(true);
    expect(isRetryableModelFailure(0, "Failed to fetch")).toBe(true);
    expect(isRetryableModelFailure(200, "")).toBe(true);
  });
  it("orderModelsByCooldown đưa model đang cooldown xuống cuối, giữ thứ tự còn lại", () => {
    const now = 1_000_000;
    const order = orderModelsByCooldown(["a", "b", "c", "d"], { b: now + 1000, c: now - 1 }, now);
    expect(order).toEqual(["a", "c", "d", "b"]);
    expect(orderModelsByCooldown(["a", "b"], {}, now)).toEqual(["a", "b"]);
    expect(MODEL_COOLDOWN_MS).toBeGreaterThan(0);
  });
});

describe("modelFailureReply", () => {
  it("503 quá tải: nói rõ UNAVAILABLE/high demand, không phải lỗi key", () => {
    const r = modelFailureReply(false, false, true, "gemini-4-hydrogen");
    expect(r).toContain("503 UNAVAILABLE");
    expect(r).toContain("gemini-4-hydrogen");
    expect(r).toContain("không phải lỗi key");
  });
  it("429 quota, location blocked và lỗi chung", () => {
    expect(modelFailureReply(false, true, true, "m")).toContain("429");
    expect(modelFailureReply(true, false, false, "m")).toContain("User location not supported");
    const generic = modelFailureReply(false, false, false, "m");
    expect(generic).toContain("Mạng nơ-ron");
  });
});
