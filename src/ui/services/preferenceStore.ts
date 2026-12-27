// preferenceStore.ts — nguồn chân lý duy nhất cho preference người dùng (ADR-0003, ADR-0005 v6).
// SSR-safe: mọi truy cập browser đều qua hàm, không đọc window ở module scope.
// Schema v2: thêm heroMode; migrate lyc_prefs_v1, vapor_crt_mode, hero-video-paused.
// Đồng bộ giữa tab qua BroadcastChannel; schema versioned để migrate.

export type UiMode = "catalog" | "crt" | "access";
export type MotionPref = "system" | "on" | "off";
export type Density = "compact" | "cozy" | "dense" | "touch";
export type HeroMode = "canvas" | "video" | "off";

export interface Preferences {
  /** catalog | crt | access — gắn data-ui-mode lên <html>, đổi semantic roles (ADR-0001). */
  uiMode: UiMode;
  /** Legacy flag tương thích vapor_crt_mode cũ — derive từ uiMode. */
  motion: MotionPref;
  sound: boolean;
  density: Density;
  /** 1.0 = mặc định; ACCESS mode gợi ý 1.15. */
  fontScale: number;
  /** Tôn trọng Save-Data: giảm ảnh/video/FX khi bật. */
  reducedData: boolean;
  /** Hero trang chủ: canvas (mặc định) | video | off. Thay khóa legacy hero-video-paused. */
  heroMode: HeroMode;
}

export const DEFAULT_PREFERENCES: Preferences = {
  uiMode: "catalog",
  motion: "system",
  sound: false,
  density: "compact",
  fontScale: 1.0,
  reducedData: false,
  heroMode: "canvas",
};

const STORAGE_KEY = "lyc_prefs_v1";
const CHANNEL_NAME = "lyc-prefs";
const SCHEMA = 2;
const LEGACY_CRT_KEY = "vapor_crt_mode";
const LEGACY_HERO_KEY = "hero-video-paused";

type Listener = (prefs: Preferences) => void;

let state: Preferences = { ...DEFAULT_PREFERENCES };
let hydrated = false;
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

function pickValidPrefs(incoming: unknown): Partial<Preferences> | null {
  if (!incoming || typeof incoming !== "object") return null;
  const out: Partial<Preferences> = {};
  const P = DEFAULT_PREFERENCES as unknown as Record<string, unknown>;
  const src = incoming as Record<string, unknown>;
  for (const k of Object.keys(P)) {
    if (src[k] !== undefined && typeof src[k] === typeof P[k]) {
      (out as Record<string, unknown>)[k] = src[k];
    }
  }
  // heroMode chỉ nhận giá trị hợp lệ
  if (out.heroMode && !["canvas", "video", "off"].includes(out.heroMode as string)) delete out.heroMode;
  if (out.uiMode && !["catalog", "crt", "access"].includes(out.uiMode as string)) delete out.uiMode;
  return out;
}

function safeParse(raw: string | null): Partial<Preferences> | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { schema?: number; prefs?: unknown };
    // Chấp nhận schema 1 (v5) và 2 (v6): v1 thiếu heroMode -> giữ default
    if ((data.schema !== 1 && data.schema !== SCHEMA) || !data.prefs) return null;
    return pickValidPrefs(data.prefs);
  } catch {
    return null;
  }
}

function migrateLegacy(rawCrt: string | null, rawHero: string | null): Partial<Preferences> | null {
  const patch: Partial<Preferences> = {};
  if (rawCrt !== null) {
    // vapor_crt_mode = "disabled" (legacy BaseLayout) => uiMode catalog; còn lại giữ catalog mặc định v6
    // (v5 mặc định CRT bật -> người dùng cũ chưa từng tắt thì chuyển catalog cho êm; muốn CRT thì bấm 1 lần)
    patch.uiMode = "catalog";
  }
  if (rawHero === "video" || rawHero === "off") patch.heroMode = rawHero;
  return Object.keys(patch).length ? patch : null;
}

/** Đọc từ localStorage (1 lần) + mở BroadcastChannel. Gọi ở client đầu tiên. */
export function hydratePreferences(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = safeParse(raw);
    if (parsed) {
      state = { ...DEFAULT_PREFERENCES, ...parsed };
      rebuildSnapshot();
    } else {
      const legacy = migrateLegacy(
        window.localStorage.getItem(LEGACY_CRT_KEY),
        window.localStorage.getItem(LEGACY_HERO_KEY)
      );
      if (legacy) {
        state = { ...DEFAULT_PREFERENCES, ...legacy };
        rebuildSnapshot();
        persist();
      }
    }
  } catch {
    // localStorage bị chặn (private mode) — dùng default
  }
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (ev: MessageEvent) => {
      const incoming = pickValidPrefs(ev.data);
      if (incoming && "uiMode" in incoming) {
        state = { ...state, ...incoming };
        rebuildSnapshot();
        emit();
      }
    };
  } catch {
    channel = null; // BroadcastChannel không có (cũ Safari) — vẫn hoạt động 1 tab
  }
}

function persist(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ schema: SCHEMA, prefs: state }));
  } catch {
    // ignore — private mode
  }
}

function emit(): void {
  for (const l of listeners) l({ ...state });
}

// Snapshot cache: useSyncExternalStore so sánh bằng Object.is — chỉ tạo snapshot mới khi state THẬT SỰ đổi.
let snapshotCache: Preferences = { ...DEFAULT_PREFERENCES };

function rebuildSnapshot(): void {
  snapshotCache = { ...state };
}

export function getPreferences(): Preferences {
  if (!hydrated) hydratePreferences();
  return snapshotCache;
}

export function setPreferences(patch: Partial<Preferences>): Preferences {
  state = { ...state, ...patch };
  rebuildSnapshot();
  persist();
  emit();
  try {
    channel?.postMessage({ ...state });
  } catch {
    // ignore
  }
  return { ...state };
}

export function subscribePreferences(listener: Listener): () => void {
  listeners.add(listener);
  listener(getPreferences());
  return () => {
    listeners.delete(listener);
  };
}

/** Helper chọn mode — CRT là "identity", ACCESS là a11y escape hatch. */
export function setUiMode(mode: UiMode): Preferences {
  const patch: Partial<Preferences> = { uiMode: mode };
  if (mode === "access") {
    patch.motion = "off";
    patch.sound = false;
    patch.fontScale = Math.max(state.fontScale, 1.15);
  }
  return setPreferences(patch);
}

export function setHeroMode(mode: HeroMode): Preferences {
  return setPreferences({ heroMode: mode });
}

export const PREF_STORAGE_KEY = STORAGE_KEY;
export const PREF_SCHEMA = SCHEMA;
