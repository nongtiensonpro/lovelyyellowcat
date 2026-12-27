// defaultCommands.ts — lệnh mặc định đăng ký cho mọi trang (ADR-0002 §3.5, v6 Phase 2).
import { registerCommand } from "./commands";
import { setUiMode, type UiMode } from "../services/preferenceStore";

function applyMode(mode: UiMode) {
  const w = window as unknown as { __lycSetUiMode?: (m: UiMode) => void };
  if (typeof w.__lycSetUiMode === "function") w.__lycSetUiMode(mode);
  else setUiMode(mode);
}

let registered = false;
export function registerDefaultCommands(): () => void {
  if (registered) return () => {};
  registered = true;

  const unsubs = [
    // ── Điều hướng ──
    registerCommand({ id: "nav-home", label: "Về trang chủ", icon: "🏠", keywords: ["home", "trang chủ"], action: () => { window.location.href = "/"; } }),
    registerCommand({ id: "nav-gallery", label: "Triển lãm tranh", icon: "🖼️", keywords: ["gallery", "tranh", "vapor"], action: () => { window.location.href = "/gallery"; } }),
    registerCommand({ id: "nav-articles", label: "Tạp chí — bài viết", icon: "📰", keywords: ["articles", "bài"], action: () => { window.location.href = "/articles"; } }),
    registerCommand({ id: "nav-ai", label: "Trò chuyện với MEOW AI", icon: "🐱", keywords: ["ai", "chat", "mèo"], action: () => { window.location.href = "/ai"; } }),
    registerCommand({ id: "nav-submit", label: "Gửi tranh của bạn", icon: "📤", keywords: ["submit", "gửi"], scope: "auth", action: () => { window.location.href = "/submit"; } }),

    // ── UI mode ──
    registerCommand({ id: "mode-crt", label: "Bật chế độ CRT", icon: "📺", keywords: ["crt", "scanline", "retro"], action: () => applyMode("crt") }),
    registerCommand({ id: "mode-catalog", label: "Chế độ CATALOG (mặc định)", icon: "📖", keywords: ["catalog", "mặc định"], action: () => applyMode("catalog") }),
    registerCommand({ id: "mode-access", label: "Chế độ ACCESS (tiếp cận)", icon: "♿", keywords: ["access", "a11y", "reduced"], action: () => applyMode("access") }),
  ];
  return () => { for (const u of unsubs) u(); registered = false; };
}

// Tự đăng ký khi import (module side-effect) — an toàn vì registerCommand idempotent
if (typeof window !== "undefined") {
  registerDefaultCommands();
}
