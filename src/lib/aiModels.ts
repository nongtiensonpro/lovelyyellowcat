// aiModels.ts — danh mục model AI chat (Gemini) dùng chung client + server.
// Danh sách hiển thị lấy TRỰC TIẾP từ Google ListModels API khi có API key;
// danh sách tĩnh dưới đây chỉ là fallback khi chưa có key / gọi API lỗi.
export interface ModelOption {
  id: string;
  name: string;
}

export const MODELS_LIST_URL =
  "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000";

export const AUTO_MODEL_OPTION: ModelOption = {
  id: "auto",
  name: "⚡ Tự động (fallback model mới nhất)",
};

// [id, thứ hạng auto-fallback] — thứ tự mảng là thứ tự hiển thị (mới nhất trước).
// Auto ưu tiên model stable free-tier chạy được trước, model paid/preview sau.
const CHAT_MODELS: Array<[string, number]> = [
  ["gemini-4-carbon", 11],
  ["gemini-4-neon", 10],
  ["gemini-helium", 7],
  ["gemini-4-hydrogen", 8],
  ["gemini-3.8-flash", 3],
  ["gemini-3.7-flash", 4],
  ["gemini-3.6-flash", 5],
  ["gemini-3.5-flash", 6],
  ["gemini-3.5-flash-lite", 0],
  ["gemini-3.1-pro-preview", 9],
  ["gemini-3.1-flash-lite", 1],
  ["gemini-3-flash-preview", 2],
];

export const FALLBACK_MODEL_ORDER = [...CHAT_MODELS]
  .sort((a, b) => a[1] - b[1])
  .map(([id]) => id);

export function modelDisplayName(id: string): string {
  const clean = id.replace(/^models\//, "");
  if (!/^gemini-/.test(clean)) return clean;
  return (
    "Gemini " +
    clean
      .slice(7)
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
  );
}

export const MODEL_OPTIONS: ModelOption[] = [
  AUTO_MODEL_OPTION,
  ...CHAT_MODELS.map(([id]) => ({ id, name: modelDisplayName(id) })),
];

// ===== Lọc + sắp xếp danh sách model từ Google ListModels API =====
const EXCLUDE_RE =
  /-tts|-image|nano-banana|-live|live-translate|native-audio|embedding|robotics|lyria|genie|transcribe|decision|antigravity|deep-research|computer-use|omni|argon|customtools|^gemma|^aqa$/i;

const CODENAME_SCORES: Record<string, number> = {
  "gemini-4-carbon": 40900,
  "gemini-4-neon": 40800,
  "gemini-helium": 40700,
  "gemini-4-hydrogen": 40600,
};

function normalizeModelId(name: string): string {
  return name.trim().replace(/^models\//, "");
}

export function isChatModel(id: string, methods?: string[]): boolean {
  const name = normalizeModelId(id);
  if (!name || name === "gemini-4-helium" || !/^gemini-/i.test(name)) return false;
  if (methods && !methods.includes("generateContent")) return false;
  if (EXCLUDE_RE.test(name)) return false;
  const version = name.match(/^gemini-(\d+)/);
  return !version || Number(version[1]) >= 3;
}

function modelSortScore(id: string): number {
  if (CODENAME_SCORES[id]) return CODENAME_SCORES[id];
  const version = id.match(/^gemini-(\d+)(?:\.(\d+))?/);
  if (!version) return 0; // alias (gemini-flash-latest...) xếp sau model cụ thể
  const variant = /carbon/.test(id)
    ? 90
    : /neon/.test(id)
      ? 80
      : /helium/.test(id)
        ? 70
        : /hydrogen/.test(id)
          ? 60
          : /-pro(?:-|$)/.test(id)
            ? 50
            : /flash-lite/.test(id)
              ? 20
              : /flash/.test(id)
                ? 30
                : 10;
  return Number(version[1]) * 10000 + Number(version[2] ?? 0) * 100 + variant;
}

export function sortChatModelIds(ids: string[]): string[] {
  return [...new Set(ids.map(normalizeModelId).filter(Boolean))].sort(
    (a, b) => modelSortScore(b) - modelSortScore(a) || a.localeCompare(b),
  );
}

interface RawApiModel {
  name?: unknown;
  displayName?: unknown;
  supportedGenerationMethods?: unknown;
}

export function selectChatModelsFromApi(rawModels: unknown): ModelOption[] {
  if (!Array.isArray(rawModels)) return [];
  const picked = new Map<string, ModelOption>();
  for (const raw of rawModels as RawApiModel[]) {
    if (!raw || typeof raw.name !== "string") continue;
    const id = normalizeModelId(raw.name);
    if (picked.has(id) || !isChatModel(id, Array.isArray(raw.supportedGenerationMethods) ? raw.supportedGenerationMethods.map(String) : undefined)) continue;
    const name =
      typeof raw.displayName === "string" && raw.displayName.trim()
        ? raw.displayName.trim()
        : modelDisplayName(id);
    picked.set(id, { id, name });
  }
  return sortChatModelIds([...picked.keys()]).map((id) => picked.get(id)!);
}

export function buildAutoModelOrder(ids: string[]): string[] {
  const unique = [...new Set(ids.map(normalizeModelId).filter((id) => id && id !== "auto"))];
  const known = FALLBACK_MODEL_ORDER.filter((id) => unique.includes(id));
  return [
    ...known,
    ...sortChatModelIds(unique.filter((id) => !FALLBACK_MODEL_ORDER.includes(id))),
  ];
}

export interface LiveModelsResult {
  /** option đầu tiên luôn là "auto" */
  models: ModelOption[];
  fetchedAt: number;
}

/** Gọi Google ListModels API trực tiếp từ trình duyệt (key không qua server). */
export async function fetchLiveModelOptions(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 8000,
): Promise<LiveModelsResult> {
  const key = apiKey.trim();
  if (!key) throw new Error("Thiếu API key.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(MODELS_LIST_URL, {
      headers: { "x-goog-api-key": key },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const models = selectChatModelsFromApi(((await res.json()) as { models?: unknown })?.models);
    if (!models.length) throw new Error("Không có model khả dụng.");
    return { models: [AUTO_MODEL_OPTION, ...models], fetchedAt: Date.now() };
  } finally {
    clearTimeout(timer);
  }
}
