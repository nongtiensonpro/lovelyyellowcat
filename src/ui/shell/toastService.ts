// toastService.ts — hàng đợi toast toàn cục (ADR-0005, v6 Phase 2).
// Pure store + subscribe (useSyncExternalStore-safe: snapshot cache chỉ đổi khi state đổi).

export type ToastTone = "info" | "success" | "error";

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

let items: ToastItem[] = [];
let snapshot: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<(list: ToastItem[]) => void>();

function emit(): void {
  snapshot = [...items];
  for (const l of listeners) l(snapshot);
}

export function subscribeToasts(listener: (list: ToastItem[]) => void): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts(): ToastItem[] {
  return snapshot;
}

/** Hiển thị toast; tự ẩn sau `ms` (mặc định 3000 ms; 0 = giữ tới khi dismiss). */
export function toast(message: string, tone: ToastTone = "info", ms = 3000): number {
  const item: ToastItem = { id: nextId++, message, tone };
  items = [...items, item];
  emit();
  if (ms > 0 && typeof setTimeout === "function") {
    setTimeout(() => dismissToast(item.id), ms);
  }
  return item.id;
}

export function dismissToast(id: number): void {
  const next = items.filter((i) => i.id !== id);
  if (next.length === items.length) return;
  items = next;
  emit();
}

/** Reset cho test. */
export function clearToasts(): void {
  items = [];
  emit();
}
