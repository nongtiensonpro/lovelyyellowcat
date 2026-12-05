// telemetry.test.ts — Phase 8: no-PII contract + sampling + safe path.
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import {
  safePath, compactUA, isSampled, sendTelemetry,
} from "../../src/ui/services/telemetry";

describe("safePath", () => {
  it("bỏ query + hash (chống lộ token trong URL)", () => {
    vi.stubGlobal("location", new URL("https://x.com/gallery?token=SECRET#hash"));
    expect(safePath()).toBe("/gallery");
    vi.unstubAllGlobals();
  });
});

describe("compactUA", () => {
  it("chỉ mobile/desktop + connection — không chuỗi UA đầy đủ", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (Windows NT 10.0) Detail/Leaked",
      connection: { effectiveType: "4g" },
    });
    const ua = compactUA();
    expect(ua).toBe("d:4g");
    expect(ua).not.toContain("Windows");
    vi.unstubAllGlobals();
  });
});

describe("isSampled", () => {
  // isSampled cache quyết định trong sessionStorage (mỗi phiên chỉ lấy mẫu một lần).
  // Node 24 (môi trường CI) KHÔNG cung cấp sessionStorage, Node 26 thì có → test phải
  // tự cài storage trong bộ nhớ, nếu không nó chỉ xanh trên đúng một phiên bản Node.
  const SAMPLE_KEY = "lyc_telemetry_sampled";
  const store = new Map<string, string>();
  const memoryStorage = {
    get length() { return store.size; },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => (store.has(k) ? (store.get(k) as string) : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  } as unknown as Storage;

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("rate 1 → luôn sampled; rate 0 → không", () => {
    expect(isSampled(1)).toBe(true);
    store.clear();
    expect(isSampled(0)).toBe(false);
  });

  it("giữ nguyên quyết định đã cache trong cùng phiên", () => {
    expect(isSampled(1)).toBe(true);
    // rate 0 nhưng cache đã có "1" → vẫn true (đúng thiết kế lấy mẫu theo phiên)
    expect(isSampled(0)).toBe(true);
    expect(store.get(SAMPLE_KEY)).toBe("1");
  });

  it("không có sessionStorage (vd. SSR/Worker) thì vẫn trả boolean, không throw", () => {
    vi.stubGlobal("sessionStorage", undefined);
    expect(typeof isSampled(1)).toBe("boolean");
    vi.unstubAllGlobals();
    Object.defineProperty(globalThis, "sessionStorage", {
      value: memoryStorage, configurable: true, writable: true,
    });
  });
});

describe("sendTelemetry", () => {
  it("dùng sendBeacon khi có", () => {
    const beacon = vi.fn();
    vi.stubGlobal("navigator", { sendBeacon: beacon });
    sendTelemetry("/api/ui-telemetry", {
      metric: "LCP", value: 1200, path: "/x", sid: "abc", fx: "low", ua: "d",
    });
    expect(beacon).toHaveBeenCalledTimes(1);
    const [url, blob] = beacon.mock.calls[0];
    expect(url).toBe("/api/ui-telemetry");
    expect(blob.type).toContain("json");
  });
  it("không bao giờ throw (silent fail)", () => {
    vi.stubGlobal("navigator", { sendBeacon: () => { throw new Error("boom"); } });
    expect(() =>
      sendTelemetry("/e", { metric: "LCP", value: 1, path: "/", sid: "s", fx: "off", ua: "d" })
    ).not.toThrow();
    vi.unstubAllGlobals();
  });
});
