// fonts.ts — tập trung font policy (ADR-0005 D3: font tự chủ, không gọi Google Fonts CDN).
// File woff2 nằm trong public/fonts/; @font-face khai báo ở src/styles/fonts.css.

/** Preload các file font chính (latin + vietnamese 400). */
export const FM_FONT_PRELOADS = [
  "/fonts/jetbrains-mono-latin-400.woff2",
  "/fonts/jetbrains-mono-vietnamese-400.woff2",
  "/fonts/vt323-latin-400.woff2",
] as const;

/** Key 3 họ font — dùng tham chiếu Tailwind theme, khi self-host đổi sang woff2. */
export const FM_FONT_FAMILIES = ["vt323", "press-start-2p", "jetbrains-mono"] as const;
export type FmFontFamily = (typeof FM_FONT_FAMILIES)[number];
