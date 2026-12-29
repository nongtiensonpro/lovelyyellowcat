// statusMonitor.ts — logic thuần cho trang /status (SERVER_MONITOR.EXE).
// Dữ liệu trạng thái lấy từ Atlassian Statuspage API v2 của Supabase, Cloudflare, Cloudinary.
// Màu dùng CSS variable token (không hex) để tự đổi theo giao diện.

export interface StatusComponent {
  id: string;
  name: string;
  status: string;
  group: boolean;
  group_id: string | null;
}

export interface StatusServiceConfig {
  match: (name: string) => boolean;
  fallbackMatch?: (name: string) => boolean;
}

export interface StatusProviderConfig {
  url: string;
  services: Record<string, StatusServiceConfig>;
}

export const STATUS_CONFIG: Record<"supabase" | "cloudflare" | "cloudinary", StatusProviderConfig> = {
  supabase: {
    url: "https://status.supabase.com/api/v2/components.json",
    services: {
      "supabase-db": {
        match: (name: string) => {
          const lower = name.toLowerCase();
          return lower.includes("database") && lower.includes("ap-southeast-1");
        },
        fallbackMatch: (name: string) => {
          const lower = name.toLowerCase();
          return (
            (lower.includes("ap-southeast-1") || lower.includes("singapore")) &&
            !lower.includes("auth") &&
            !lower.includes("storage") &&
            !lower.includes("realtime")
          );
        },
      },
      "supabase-auth": {
        match: (name: string) => {
          const lower = name.toLowerCase();
          return lower.includes("auth") && lower.includes("ap-southeast-1");
        },
        fallbackMatch: (name: string) => {
          const lower = name.toLowerCase();
          return lower.includes("auth") && !lower.includes("ap-");
        },
      },
    },
  },
  cloudflare: {
    url: "https://www.cloudflarestatus.com/api/v2/components.json",
    services: {
      "cloudflare-workers": {
        match: (name: string) => {
          const lower = name.toLowerCase();
          return (
            lower === "cloudflare workers" ||
            lower === "workers" ||
            (lower.includes("workers") &&
              !lower.includes("kv") &&
              !lower.includes("durable") &&
              !lower.includes("ai"))
          );
        },
        fallbackMatch: (name: string) => name.toLowerCase().includes("workers"),
      },
    },
  },
  cloudinary: {
    url: "https://status.cloudinary.com/api/v2/components.json",
    services: {
      "cloudinary-cdn": {
        match: (name: string) => {
          const lower = name.toLowerCase();
          return lower.includes("cdn") || lower.includes("delivery") || lower.includes("media delivery");
        },
        fallbackMatch: (name: string) => {
          const lower = name.toLowerCase();
          return lower.includes("upload") || lower.includes("api");
        },
      },
    },
  },
};

export interface StatusVisual {
  /** màu đèn */
  dot: string;
  /** nhãn hiển thị */
  label: string;
  /** màu chữ */
  color: string;
  /** số vạch tín hiệu sáng (trên thang 10 vạch của trang /status) */
  bars: number;
}

export const STATUS_MAP: Record<string, StatusVisual> = {
  operational: { dot: "var(--color-vapor-green)", label: "ONLINE", color: "var(--color-vapor-green)", bars: 10 },
  degraded_performance: { dot: "var(--color-vapor-yellow)", label: "DEGRADED", color: "var(--color-vapor-yellow)", bars: 7 },
  partial_outage: { dot: "var(--color-vapor-orange)", label: "PARTIAL", color: "var(--color-vapor-orange)", bars: 5 },
  major_outage: { dot: "var(--color-error-red)", label: "OFFLINE", color: "var(--color-error-red)", bars: 1 },
  under_maintenance: { dot: "var(--color-vapor-blue)", label: "MAINT", color: "var(--color-vapor-blue)", bars: 6 },
  unknown: { dot: "var(--color-win-dark)", label: "N/A", color: "var(--color-text-secondary)", bars: 3 },
  error: { dot: "var(--color-vapor-purple)", label: "ERROR", color: "var(--color-vapor-purple)", bars: 1 },
};

export const SIGNAL_BARS = 10;

export function statusVisual(status: string): StatusVisual {
  return STATUS_MAP[status] ?? STATUS_MAP.unknown;
}

export function findComponentStatus(
  components: StatusComponent[],
  matchFn: (name: string) => boolean,
  fallbackFn?: (name: string) => boolean
): string {
  const nonGroupComponents = components.filter((c) => !c.group);
  const primary = nonGroupComponents.find((c) => matchFn(c.name));
  if (primary) return primary.status;
  if (fallbackFn) {
    const fallback = nonGroupComponents.find((c) => fallbackFn(c.name));
    if (fallback) return fallback.status;
  }
  return "unknown";
}

export type OverallLevel = "ok" | "degraded" | "outage" | "error" | "unknown";

export interface OverallSummary {
  level: OverallLevel;
  checked: number;
  headline: string;
  badge: string;
  summary: string;
  visual: StatusVisual;
}

/** Tổng hợp từ nhãn các kênh (bỏ qua kênh EXT/CHECK/N/A). */
export function computeOverall(labels: string[]): OverallSummary {
  const checkedLabels = labels.filter((l) => l !== "CHECK..." && l !== "EXT ↗" && l !== "N/A");
  const checked = checkedLabels.length;
  const anyOffline = checkedLabels.some((l) => l === "OFFLINE" || l === "PARTIAL");
  const anyError = checkedLabels.some((l) => l === "ERROR");
  const allOnline = checked > 0 && checkedLabels.every((l) => l === "ONLINE");

  if (anyOffline) {
    return {
      level: "outage",
      checked,
      headline: "CÓ SỰ CỐ HẠ TẦNG",
      badge: "OUTAGE",
      summary: "⚠️ Có sự cố!",
      visual: STATUS_MAP.major_outage,
    };
  }
  if (anyError) {
    return {
      level: "error",
      checked,
      headline: "KHÔNG KẾT NỐI ĐƯỢC API TRẠNG THÁI",
      badge: "WARN",
      summary: `Không gọi được API (${checked}/4)`,
      visual: STATUS_MAP.error,
    };
  }
  if (allOnline) {
    return {
      level: "ok",
      checked,
      headline: "TẤT CẢ HỆ THỐNG ỔN ĐỊNH",
      badge: "ALL OK",
      summary: "Hoạt động tốt",
      visual: STATUS_MAP.operational,
    };
  }
  if (checked === 0) {
    return {
      level: "unknown",
      checked,
      headline: "ĐANG CHỜ DỮ LIỆU TRẠNG THÁI",
      badge: "INIT",
      summary: "Đang kết nối...",
      visual: STATUS_MAP.unknown,
    };
  }
  return {
    level: "degraded",
    checked,
    headline: "MỘT SỐ DỊCH VỤ GIÁN ĐOẠN",
    badge: "DEGRADED",
    summary: "Phản hồi chậm",
    visual: STATUS_MAP.degraded_performance,
  };
}
