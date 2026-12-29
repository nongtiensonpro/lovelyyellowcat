import { describe, it, expect, vi } from "vitest";
import {
  AUTO_MODEL_OPTION,
  FALLBACK_MODEL_ORDER,
  MODEL_OPTIONS,
  MODELS_LIST_URL,
  buildAutoModelOrder,
  fetchLiveModelOptions,
  isChatModel,
  modelDisplayName,
  selectChatModelsFromApi,
  sortChatModelIds,
} from "../../src/lib/aiModels";

// Trích từ ListModels API thật (Google, 29/12/2026) — gồm cả model chat lẫn model bị loại.
const SAMPLE_API_MODELS = [
  { name: "models/gemini-2.5-flash-preview-tts", displayName: "Gemini 2.5 Flash Preview TTS", supportedGenerationMethods: ["countTokens", "generateContent"] },
  { name: "models/gemini-2.5-pro", displayName: "Gemini 2.5 Pro", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3-flash-preview", displayName: "Gemini 3 Flash Preview", supportedGenerationMethods: ["generateContent", "countTokens"] },
  { name: "models/gemini-3.1-pro-preview", displayName: "Gemini 3.1 Pro Preview", supportedGenerationMethods: ["generateContent", "countTokens"] },
  { name: "models/gemini-3.1-pro-preview-customtools", displayName: "Gemini 3.1 Pro Preview Custom Tools", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3-pro-image", displayName: "Nano Banana Pro", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.1-flash-image-preview", displayName: "Nano Banana 2", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.5-flash", displayName: "Gemini 3.5 Flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.5-flash-lite", displayName: "Gemini 3.5 Flash Lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.6-flash", displayName: "Gemini 3.6 Flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.7-flash", displayName: "Gemini 3.7 Flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-flash", displayName: "Gemini 3.8 Flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-flash-tts", displayName: "Gemini 3.8 Flash TTS", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-live", displayName: "Gemini 3.8 Live", supportedGenerationMethods: ["bidiGenerateContent"] },
  { name: "models/gemini-4-argon", displayName: "Gemini 4 Argon", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-4-carbon", displayName: "Gemini 4 Carbon", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-4-neon", displayName: "Gemini 4 Neon", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-4-hydrogen", displayName: "Gemini 4 Hydrogen", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-helium", displayName: "Gemini Helium", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-4-helium", displayName: "Gemini 4 Helium", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-omni-1.2-flash", displayName: "Gemini Omni 1.2 Flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-robotics-er-2-preview", displayName: "Gemini Robotics-ER 2 Preview", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-transcribe-1", displayName: "Gemini Transcribe 1", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-embedding-2", displayName: "Gemini Embedding 2", supportedGenerationMethods: ["embedContent"] },
  { name: "models/lyria-4", displayName: "Lyria 4", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-flash-latest", displayName: "Gemini Flash Latest", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-flash-lite-latest", displayName: "Gemini Flash-Lite Latest", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-pro-latest", displayName: "Gemini Pro Latest", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemma-4-31b-it", displayName: "Gemma 4 31B IT", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-flash", displayName: "Gemini 3.8 Flash (duplicate)", supportedGenerationMethods: ["generateContent"] },
];

describe("aiModels catalog", () => {
  it("MODEL_OPTIONS có auto đầu tiên, đủ model mới nhất, không trùng", () => {
    expect(MODEL_OPTIONS[0].id).toBe("auto");
    expect(AUTO_MODEL_OPTION.id).toBe("auto");
    const ids = MODEL_OPTIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const latest of ["gemini-4-carbon", "gemini-4-neon", "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.7-flash"]) {
      expect(ids, latest).toContain(latest);
    }
    for (const id of FALLBACK_MODEL_ORDER) expect(ids).toContain(id);
  });

  it("FALLBACK_MODEL_ORDER ưu tiên model free-tier ổn định, bỏ model deprecated", () => {
    expect(new Set(FALLBACK_MODEL_ORDER).size).toBe(FALLBACK_MODEL_ORDER.length);
    expect(FALLBACK_MODEL_ORDER[0]).toBe("gemini-3.5-flash-lite");
    expect(FALLBACK_MODEL_ORDER.slice(0, 3)).toEqual(["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3-flash-preview"]);
    expect(FALLBACK_MODEL_ORDER).not.toContain("auto");
    expect(FALLBACK_MODEL_ORDER).not.toContain("gemini-4-argon");
    expect(FALLBACK_MODEL_ORDER).not.toContain("gemini-2.5-pro");
    expect(FALLBACK_MODEL_ORDER).not.toContain("gemini-2.5-flash");
  });

  it("modelDisplayName trả nhãn đẹp hoặc id đã bỏ tiền tố models/", () => {
    expect(modelDisplayName("gemini-3.8-flash")).toBe("Gemini 3.8 Flash");
    expect(modelDisplayName("models/gemma-4-31b-it")).toBe("gemma-4-31b-it");
  });

  it("isChatModel loại đúng model ảnh/tts/live/embedding/legacy", () => {
    expect(isChatModel("gemini-3.8-flash", ["generateContent"])).toBe(true);
    expect(isChatModel("gemini-4-carbon", ["generateContent"])).toBe(true);
    expect(isChatModel("gemini-3.8-flash-tts", ["generateContent"])).toBe(false);
    expect(isChatModel("gemini-3.1-flash-image", ["generateContent"])).toBe(false);
    expect(isChatModel("gemini-3.8-live", ["bidiGenerateContent"])).toBe(false);
    expect(isChatModel("gemini-embedding-2", ["embedContent"])).toBe(false);
    expect(isChatModel("gemini-2.5-pro", ["generateContent"])).toBe(false);
    expect(isChatModel("gemini-4-argon", ["generateContent"])).toBe(false);
    expect(isChatModel("gemini-4-helium", ["generateContent"])).toBe(false);
    expect(isChatModel("lyria-4", ["generateContent"])).toBe(false);
  });

  it("selectChatModelsFromApi lọc, khử trùng, sắp xếp mới nhất lên đầu", () => {
    const selected = selectChatModelsFromApi(SAMPLE_API_MODELS);
    const ids = selected.map((m) => m.id);
    expect(ids[0]).toBe("gemini-4-carbon");
    expect(ids[1]).toBe("gemini-4-neon");
    expect(ids).toContain("gemini-helium");
    expect(ids).toContain("gemini-3.8-flash");
    expect(ids[ids.indexOf("gemini-3.8-flash") + 1]).toBe("gemini-3.7-flash");
    expect(ids).not.toContain("gemini-3.8-flash-tts");
    expect(ids).not.toContain("gemini-3-pro-image");
    expect(ids).not.toContain("gemini-3.1-flash-image-preview");
    expect(ids).not.toContain("gemini-3.8-live");
    expect(ids).not.toContain("gemini-embedding-2");
    expect(ids).not.toContain("gemini-4-argon");
    expect(ids).not.toContain("gemini-2.5-pro");
    expect(ids).not.toContain("gemini-4-helium");
    expect(ids).not.toContain("gemini-omni-1.2-flash");
    expect(ids).not.toContain("gemini-robotics-er-2-preview");
    expect(ids).not.toContain("gemini-transcribe-1");
    expect(ids).not.toContain("lyria-4");
    expect(ids).not.toContain("gemma-4-31b-it");
    const flash38 = selected.filter((m) => m.id === "gemini-3.8-flash");
    expect(flash38).toHaveLength(1);
    expect(flash38[0].name).toBe("Gemini 3.8 Flash");
    expect(selectChatModelsFromApi(null)).toEqual([]);
    expect(selectChatModelsFromApi([{ name: 123 }])).toEqual([]);
  });

  it("sortChatModelIds xếp model version mới (chưa biết trước) lên trước nhờ điểm số", () => {
    const sorted = sortChatModelIds(["gemini-3.8-flash", "gemini-5-flash", "gemini-3.1-pro-preview"]);
    expect(sorted).toEqual(["gemini-5-flash", "gemini-3.8-flash", "gemini-3.1-pro-preview"]);
  });

  it("buildAutoModelOrder bỏ auto, ưu tiên fallback rồi mới tới model lạ", () => {
    const order = buildAutoModelOrder(["auto", "gemini-4-carbon", "gemini-3.8-flash", "gemini-3.8-flash", "gemini-5-ultra"]);
    expect(order[0]).toBe("gemini-3.8-flash");
    expect(order).toContain("gemini-4-carbon");
    expect(order[order.length - 1]).toBe("gemini-5-ultra");
    expect(order).not.toContain("auto");
    expect(buildAutoModelOrder([])).toEqual([]);
  });
});

describe("fetchLiveModelOptions + cache", () => {
  it("gọi ListModels với x-goog-api-key và trả về [auto, ...model chat]", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ models: SAMPLE_API_MODELS }),
    })) as unknown as typeof fetch;
    const result = await fetchLiveModelOptions("AIza-test-key", fetchMock);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = (fetchMock as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe(MODELS_LIST_URL);
    expect((init as RequestInit).headers).toEqual({ "x-goog-api-key": "AIza-test-key" });
    expect(result.models[0].id).toBe("auto");
    expect(result.models.some((m) => m.id === "gemini-4-carbon")).toBe(true);
    expect(result.fetchedAt).toBeGreaterThan(0);
  });

  it("ném lỗi khi thiếu key / HTTP lỗi / danh sách rỗng", async () => {
    await expect(fetchLiveModelOptions("  ")).rejects.toThrow(/API key/);
    const httpFail = vi.fn(async () => ({ ok: false, status: 403, json: async () => ({}) })) as unknown as typeof fetch;
    await expect(fetchLiveModelOptions("AIza-x", httpFail)).rejects.toThrow(/403/);
    const empty = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ models: [{ name: "models/gemini-3-pro-image", supportedGenerationMethods: ["generateContent"] }] }) })) as unknown as typeof fetch;
    await expect(fetchLiveModelOptions("AIza-x", empty)).rejects.toThrow(/Không có model/);
  });
});
