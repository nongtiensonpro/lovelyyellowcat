// ToastHost.tsx — một host duy nhất cho toast toàn cục + live region (v6 Phase 2).
import React, { useSyncExternalStore } from "react";
import { subscribeToasts, getToasts, dismissToast } from "./toastService";

const TONE_CLASS: Record<string, string> = {
  info: "win95-container bg-win-gray text-black",
  success: "win95-container bg-win-gray text-black",
  error: "win95-container bg-win-gray text-black",
};

export const ToastHost: React.FC = () => {
  const items = useSyncExternalStore(subscribeToasts, getToasts, getToasts);
  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-toast flex flex-col gap-1.5 items-center pointer-events-none px-2 w-full max-w-md"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`${TONE_CLASS[t.tone] ?? TONE_CLASS.info} font-retro text-xs font-bold px-3 py-1.5 shadow-lg pointer-events-auto flex items-center gap-2 max-w-full`}
        >
          <span aria-hidden="true">{t.tone === "success" ? "✅" : t.tone === "error" ? "⚠️" : "💬"}</span>
          <span className="min-w-0 break-words">{t.message}</span>
          <button
            type="button"
            className="win95-btn px-1 py-0 text-[10px] ml-1 shrink-0"
            aria-label="Đóng thông báo"
            onClick={() => dismissToast(t.id)}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};
