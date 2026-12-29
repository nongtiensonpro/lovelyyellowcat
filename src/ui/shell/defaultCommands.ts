// defaultCommands.ts — lệnh mặc định đăng ký cho mọi trang (ADR-0002 §3.5, v6 Phase 2).
import { registerCommand } from "./commands";
import { setUiMode, setPreferences, type UiMode, type Density } from "../services/preferenceStore";

function applyDensity(d: Density) {
  setPreferences({ density: d });
  document.documentElement.setAttribute("data-density", d);
}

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
    registerCommand({ id: "nav-status", label: "Trạng thái hệ thống — SERVER_MONITOR.EXE", icon: "📡", keywords: ["status", "monitor", "trạng thái", "hệ thống"], action: () => { window.location.href = "/status"; } }),
    registerCommand({ id: "nav-submit", label: "Gửi tranh của bạn", icon: "📤", keywords: ["submit", "gửi"], scope: "auth", action: () => { window.location.href = "/submit"; } }),

    // ── UI mode ──
    registerCommand({ id: "mode-crt", label: "Bật chế độ CRT", icon: "📺", keywords: ["crt", "scanline", "retro"], action: () => applyMode("crt") }),
    registerCommand({ id: "mode-catalog", label: "Chế độ CATALOG (mặc định)", icon: "📖", keywords: ["catalog", "mặc định"], action: () => applyMode("catalog") }),
    registerCommand({ id: "mode-access", label: "Chế độ ACCESS (tiếp cận)", icon: "♿", keywords: ["access", "a11y", "reduced"], action: () => applyMode("access") }),

    // ── Mật độ (DENSE mode, ADR-0005) ──
    registerCommand({ id: "density-dense", label: "Chế độ xem DENSE (mật độ cao)", icon: "▦", keywords: ["dense", "dày", "density"], action: () => applyDensity("dense") }),
    registerCommand({ id: "density-compact", label: "Mật độ COMPACT (mặc định)", icon: "▤", keywords: ["compact", "mặc định", "density"], action: () => applyDensity("compact") }),
  ];
  return () => { for (const u of unsubs) u(); registered = false; };
}

// Tự đăng ký khi import (module side-effect) — an toàn vì registerCommand idempotent
if (typeof window !== "undefined") {
  registerDefaultCommands();
}
