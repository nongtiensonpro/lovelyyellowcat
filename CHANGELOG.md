# CHANGELOG — lovelyyellowcat v5 "ULTIMATE OVERENGINEER" + v6 "CATALOG OASIS"

## [6.9.0] — 2026-12-30 — Accessibility contrast pass: chữ rõ trên nền sáng, giữ nguyên neon trên nền tối

### Fixed — WCAG contrast (Background/foreground colors warning)
- **Token màu**: `coffeeGreen` #006241 → **#004d33** (contrast 5.47 trên win-gray, 9.96 trên trắng) cho `.footer-status`; `sealRed` #a0101a → **#8f0d17** (5.16 trên win-gray) cho `.editorial-kicker`; `stickerRed` #e91d2a → **#d61522** (5.26 với chữ trắng cho seal/badge đỏ); `vaporBlueDark` #1084d0 → **#0b64a8** (6.17 với chữ trắng cho mọi titlebar/win95-header gradient, vẫn giữ sắc xanh).
- **Nền tối/section**: `.home-masthead` thêm `background-color: cosmic-deep` để computed background đúng nền tối (hết cảnh báo chữ trắng trên xám fallback của `win95-container`); `.section-bar--olive` đổi nền sang `#5c5a14` (chữ trắng đạt 7.17, giữ tông olive).
- **Thay chữ neon trên nền sáng bằng “ink” đậm cùng hệ màu** (giữ nguyên neon trên nền tối):
  - `text-vapor-purple` → `text-purple-800` (4.79 trên win-gray, 8.72 trên trắng); `text-vapor-blue` trên nền sáng → `text-blue-800`; `text-vapor-green` trên nền sáng → `text-green-900`; `text-vapor-pink` trên nền trắng → `text-pink-800`; `text-win-dark` → `text-win-darkest` (5.7 trên win-gray).
  - Áp dụng cho: `/gallery` (READY, empty state), lightbox (tiêu đề info), `/gallery/[id]`, `/artists`, `/terms`, `/privacy`, `/ai-disclosure`, `/ai-security`, `/report`, `/favorites`, `/login`, `/bookmarks`, `/profile/[userId]`, `/articles/[slug]`, `/articles`, components `AiChatStation`, `AiChatWindow`, `RealtimeComments`, `SearchModal`, `NotificationCenter`, `NotificationBell`, `SystemPalette`, `FavoriteButton`, `ReactionBar`, `GalleryGrid`, `GalleryLightbox`, `GameDock`, `ConsentBanner`, `MobileTabBar`, `LazyImage`, `ProfileEditor`, `ArticleEditor`, `SubmissionWizard`, `CloudinaryUpload`, `ErrorBoundary`, `RetroWindow`.
- **Gradient titlebar**: đổi các gradient `from-vapor-purple to-vapor-pink/blue` (chữ trắng chỉ đạt 3.26/1.88) → `from-sticker-purple via-win-titlebar to-vapor-blue-dark` (trắng ≥ 6.17); header thông báo `from-vapor-orange to-vapor-pink` chuyển sang chữ đen (8.5+); card “Nhịp quét” ở `/status` chuyển sang nền tím–xanh đậm chữ trắng.
- **Card mini game / AI / topics**: tiêu đề game `text-purple-800`; icon step AI có `color: vapor-yellow`; nút HUD/scroll vẫn giữ màu neon trên nền tối.

### Verification
- Quét contrast tự động (computed style + alpha blend + OKLCH→sRGB) trên 16 trang public + AI station (chat/settings/topics) + lightbox + article + profile: **0 lỗi contrast nền đặc** (còn lại chỉ là nút disabled – WCAG miễn trừ).
- 8 gate local đều EXIT 0; test 46 file / 385 test; CSS 225.666 / 226.000 B, JS 678.939 / 680.000 B.

## [6.8.0] — 2026-12-30 — Arcade v7: 2 mini game rõ ràng, tối ưu mobile

### Changed
- **Trang chủ**: thêm section bar “🕹️ Arcade // Mini game — 2 GAME RETRO · CHẠM ĐỂ CHƠI” phía trên dock để người đọc biết ngay đây là 2 game chơi được.
- **Thẻ game (`GameDock.astro` + `components.css`)**:
  - Bố cục thẻ ngang gọn: vùng canvas attract (tỉ lệ 3:1, tag tên file `PONG.SYS`/`SNAKE.EXE`, icon neon) bên trái + nội dung bên phải (tiêu đề, mô tả, nút CTA **▶ CHƠI NGAY <FILE>**) — desktop 2 thẻ 679×120, mobile 1 cột full-width 375×96.
  - Mobile trước đây ẩn toàn bộ mô tả + CTA và chỉ còn 2 thẻ 183×58; nay hiển thị đầy đủ tên game, mô tả 2 dòng, CTA rõ ràng; vùng chạm toàn thẻ 375×96.
- **Overlay game** (desktop + mobile):
  - Nền tối sâu `rgba(11,0,26,.94)`, viền Win95; titlebar mobile chỉ hiện `PONG.SYS` / `SNAKE.EXE` + nút đóng 30px (ẩn dòng phím tắt dài), desktop vẫn hiện đầy đủ HUD phím tắt.
  - Canvas giới hạn theo chiều cao viewport trên desktop (`min(100%, (100dvh - 140px) * 16/9)`) để không phải cuộn; đo thực tế 1258×708 trong cửa sổ 1280×829 trên màn 1440×900.
  - D-pad Neon Snake và 2 nút ▲▼ Vapor Pong: nút 60px, dải điều khiển nền tối full-width, căn giữa; nút bấm có phản hồi `:active` màu vàng; hướng dẫn chơi 10px dễ đọc.
  - HUD gọn: SCORE/BEST + nút TẠM DỪNG / CHƠI LẠI / ĐÓNG (min-height 40px trên mobile).
- **Sửa lỗi mobile**: khi mở game thêm `body.arcade-open` → ẩn `.mobile-tabbar` (trước đây tabbar đè lên overlay do stacking context) và khóa cuộn trang (`body.style.overflow = hidden`), khôi phục đầy đủ khi đóng.

### Budget / Tests
- Giữ nguyên JS 678.851 / 680.000 B; CSS 225.886 / 226.000 B (rút gọn block arcade trong `components.css`); bundle 40/40, hydration 0/2/14.
- Kiểm local 1440×900 & 390×844: dock 2 cột/1 cột, overlay Pong 374×395 & Snake 374×527 mobile không cuộn, tabbar ẩn khi chơi và hiện lại khi đóng; không lỗi console, không tràn ngang. Test 46 file / 385 test pass.

## [6.7.0] — 2026-12-30 — Gallery v7: phòng triển lãm gọn, viewer full-frame

### Changed
- **`/gallery` (`index.astro`)**: thay hero glitch lớn + khối SYSTEM_STATUS rườm rà bằng header Win95 gọn (tiêu đề, tagline, badge số tác phẩm, nút Gửi tranh / Nghệ sĩ).
- **`GalleryToolbar.tsx`**: gộp search + nhãn + sắp xếp vào 1 khối Win95 gọn, bỏ inline min-height; nhãn/sắp xếp wrap gọn trên mobile.
- **`GalleryGrid.tsx`**: chuyển masonry columns sang CSS grid dùng hết chiều ngang — 1 tác phẩm: 1 cột giới hạn vừa; 2 tác phẩm: 2 cột đều nhau; 3+: 3 cột desktop / 2 cột tablet / 1 cột mobile; thanh trạng thái gọn.
- **`GalleryCard.tsx`**: ảnh đồng nhất tỉ lệ 16:9 (không còn card cao thấp lệch), hover zoom + badge "🔍 XEM LỚN"; giữ nguyên bất biến chống bug: toàn card là 1 thẻ `<a>`, FavoriteButton là sibling ngoài `<a>`, href `?view=id`, aria-label giữ nguyên cho test hồi quy.
- **`GalleryLightbox.tsx`**: viewer full-frame — thanh tiêu đề và dock dưới trải hết chiều ngang; ảnh chiếm toàn bộ vùng stage còn lại (không còn giới hạn `max-w-4xl`/`max-h-[70vh]`), Zen mode tràn 100dvh; dock dưới gọn 3 hàng (info + share, reactions + filter/zoom/slideshow, filmstrip thumb lớn hơn); nền radial glow vaporwave (`gallery.css`).
- **`/gallery/[id]`**: ảnh rộng hơn (8/4 cột), bỏ nút `?` chết, thêm nút **Xem toàn màn hình** mở lightbox qua `/gallery?view=id`.

### Fixed / Hardened
- Khóa cuộn trang phía sau khi mở lightbox (`body.overflow=hidden`, khôi phục khi đóng) + dọn toast timer khi unmount.
- Filmstrip tự cuộn **trong dải thumb** bằng `scrollLeft` thay vì `scrollIntoView` (tránh kéo trang), tôn trọng vị trí tim active.
- PreventDefault cho ArrowLeft/ArrowRight trong lightbox để không cuộn trang nền.
- Bỏ toàn bộ inline `style minHeight` trong lightbox → rule CSS `.gallery-lb .win95-btn`, giảm JS và thống nhất touch target 28px.

### Tests / Budget
- `tests/unit/galleryRebuild.test.tsx` 8/8 pass (click card mở đúng artwork + favorite sibling, deep-link, đóng xóa ?view, ArrowRight wrap-around, Zen/Esc, hold-C compare, help ?, nút ? titlebar); toàn bộ 46 file / 385 test pass.
- JS 678.692 / 680.000 B, CSS 225.922 / 226.000 B, bundle 40 / 40, hydration 0 / 2 / 14.

## [6.6.0] — 2026-12-30 — Cyber Cat AI v7: tinh gọn, full không gian, streaming mượt

### Changed
- **Thiết kế lại toàn bộ trạm AI (`AiChatStation.tsx` + `src/styles/ai.css`)**:
  - Bỏ ASCII banner cồng kềnh, active persona card trùng lặp và các khối thừa; bố cục 2 cột (sidebar 264px + chat flex) chiếm trọn chiều ngang, chiều cao `clamp(540px, calc(100dvh - 300px), 940px)` để vừa khung hình 1440×900 (đo thực tế: station 1373×600, đáy 875 < 900).
  - Sidebar gọn: danh sách phiên co giãn lấp đầy chiều cao, 4 nhân cách dạng lưới 2 cột (mobile 4 cột), footer trạng thái Key/Model/Tin nhắn.
  - Header chat hiển thị nhân cách + mô tả + số tin nhắn + trạng thái E2EE; message bubble nền tối kiểu terminal (model: cosmic + viền xanh; user: gradient tím–hồng), Markdown gõ mượt, details model gọn lại.
  - Chip gợi ý + composer gộp sát đáy; status bar gọn 1 dòng; nút **↓ Tin mới nhất** khi người dùng cuộn lên.
  - Tab Cấu hình & Gợi ý dùng `.ai-panel-scroll` lấp đầy chiều cao thay vì hộp cứng 550px.
- **`src/pages/ai.astro`**: thay hero lớn + intro callout + 2 thanh thông báo bằng topbar terminal 1 hàng (tiêu đề + badge E2EE/Gemini + link nhanh) và 1 dòng thông báo AI/riêng tư gọn.

### Fixed — streaming giật cục & tự cuộn trang
- **Gom chunk SSE theo nhịp 33ms** (`STREAM_FLUSH_MS`) thay vì `setSessions` cho từng token; flush nốt phần còn lại trước khi chốt kết quả; reset timer khi đổi model (áp dụng cho cả gửi mới và viết tiếp).
- **Bỏ `scrollIntoView({ behavior: "smooth" })`** gây cuộn cả trang: chuyển sang cuộn riêng vùng `.ai-messages` bằng `scrollTop = scrollHeight`, chỉ tự bám đáy khi người dùng đang ở gần đáy (ngưỡng 72px), có nút nhảy xuống cuối và reset khi đổi phiên.
- **`<MarkdownLines>` memo hóa** bằng `React.memo`: các tin nhắn cũ không bị parse markdown lại mỗi lần chunk mới.

### Budget / Tests
- JS 678.672 / 680.000 B, CSS 225.028 / 226.000 B, bundle 40 / 40, hydration 0 / 2 / 14, test 46 file / 385 test.
- Kiểm local 1440×900 & 390×844: không tràn ngang (1440/1440, 390/390), không lỗi console; kiểm bubble bằng dữ liệu mẫu.

## [6.5.1] — 2026-12-29 — Xử lý lỗi 503 UNAVAILABLE (model quá tải phía Google)

### Fixed
- **Nguyên nhân lỗi 503**: Google trả `503 UNAVAILABLE` kèm thông điệp "This model is currently experiencing high demand. Spikes in demand are usually temporary." cho một số model mới/đang quá tải (kiểm chứng trực tiếp qua ListModels/generateContent: `gemini-4-hydrogen`, `gemini-3.8-flash`, `gemini-3.7-flash`, `gemini-3.6-flash`, `gemini-3.5-flash`, `gemini-helium`… lúc 503 lúc 200). Đây là lỗi phía Google, không phải lỗi API key hay máy chủ LovelyYellowCat.
- **`aiStreamCore.ts`**: thêm `isOverloadError`, `isQuotaError`, `isAuthErrorStatus`, `isRetryableModelFailure`, `orderModelsByCooldown`, `MODEL_COOLDOWN_MS`, `modelFailureReply`.
- **`AiChatStation.tsx`**:
  - Không retry cùng model khi gặp 400/401/403/404/429/503 — chuyển model kế tiếp ngay (giảm log 503 trùng lặp và thời gian chờ).
  - Dừng ngay vòng thử model khi lỗi xác thực (401/403) hoặc chặn vị trí — tránh spam lỗi từ Google.
  - Model gặp 503/429 được đưa vào cooldown 5 phút và xếp xuống cuối danh sách auto-fallback cho các lượt sau.
  - Thông báo lỗi rõ ràng: 503 → "Model ... đang quá tải tạm thời phía Google (503 UNAVAILABLE — high demand), không phải lỗi key hay máy chủ"; 429 → hết hạn mức/không khả dụng với key hiện tại; giữ nguyên chi tiết HTTP từng model trong Error Logs.
  - Đổi tiêu đề khung thử lại thành "THỬ LẠI HOẶC ĐỔI API KEY" để không gây hiểu nhầm 503 là lỗi key.
- **Thứ tự auto-fallback** ưu tiên các model Flash-Lite/Flash ổn định hiện hành (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3-flash-preview` → `gemini-3.8-flash` → …) để giảm khả năng gặp 503 khi dùng Auto.
- **`src/pages/api/ai/chat.ts`**: nhận diện 503 quá tải và trả lời thân thiện tương tự (stream + non-stream).

### Tests
- `tests/unit/aiStreamCore.test.ts`: +6 test cho phân loại 503/429/401, retry, cooldown và `modelFailureReply` → 46 file / 385 test.
- Budget: JS 679.880 / 680.000 B, CSS 221.722 / 226.000 B, bundle 40 / 40.

## [6.5.0] — 2026-12-29 — Danh sách Model AI động từ Google ListModels API

### Added
- **`src/lib/aiModels.ts`** — danh mục model chat dùng chung client + server: gọi trực tiếp `GET https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000` (header `x-goog-api-key`, key BYOK/hệ thống không qua server) để lấy danh sách model mới nhất; tự lọc model chat văn bản (`generateContent`, bỏ ảnh/TTS/live/audio/embedding/robotics/Lyria/Genie/omni/transcribe/legacy 2.x/deprecated argon), khử trùng và sắp xếp model mới nhất lên đầu.
- Tự động xếp thứ tự auto-fallback: ưu tiên model stable free-tier đã kiểm chứng chạy được (`gemini-3.8-flash` → `gemini-3.7-flash` → `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3-flash-preview` → `gemini-flash-latest` → … → Gemini 4/Helium), model mới chưa biết tự xếp theo số phiên bản.
- Cập nhật danh sách tĩnh dự phòng lên thời điểm 29/12/2026: Gemini 4 Carbon / Neon / Hydrogen, Gemini Helium, Gemini 3.8 / 3.7 / 3.6 / 3.5 Flash, 3.5 Flash-Lite, 3.1 Pro Preview, 3.1 Flash-Lite, 3 Flash Preview (bỏ danh sách cũ thiếu Gemini 4 / 3.8).
- **`tests/unit/aiModels.test.ts`** (9 test) → 46 file / 379 test.

### Changed
- **`AiChatStation.tsx`**: dropdown model (menubar + Cài đặt) dùng danh sách động; tự tải lại khi có API key; hiển thị `● LIVE (n)` / `○ Dự phòng (n)`, thời điểm cập nhật và nút **↻ Làm mới**; nếu key lỗi hiện cảnh báo và giữ danh sách dự phòng. Auto-fallback dùng đúng thứ tự model live.
- **`src/pages/api/ai/chat.ts`**: bỏ bản sao `FALLBACK_MODEL_ORDER` cứng, dùng chung từ `src/lib/aiModels.ts`; `aiPersonaData.ts` re-export tương thích; `AiChatWindow.tsx` bỏ model mặc định cứng.

### Budget
- JS 679.992 / 680.000 B, CSS 221.722 / 226.000 B, bundle 40 / 40, hydration 0 / 2 / 14, test 46 file / 379 test.

## [6.4.0] — 2026-12-29 — CAT_AI_TRANSMISSION toàn chiều ngang + dọn SERVER_MONITOR khỏi trang chủ

### Changed
- **CAT_AI_GREETING.EXE** (CatAiGreetingBanner.astro) thiết kế lại thành banner toàn chiều ngang (rời rail 310px, đặt ngay trên mục Bài viết nổi bật; danh sách bài viết giờ chiếm trọn chiều ngang):
  - Mèo vàng neon SVG động: gật đầu, vẫy đuôi, nháy mắt, nốt nhạc bay + quầng mặt trời vaporwave có vạch kẻ phía sau.
  - Chữ chào gõ kiểu máy đánh chữ (caret nhấp nháy), tự đổi lời chào mỗi 11 giây hoặc bấm **Lời Chào Khác**; tôn trọng prefers-reduced-motion và data-fx.
  - Thanh equalizer 12 vạch động cạnh nhãn GEMINI STREAM · 1995; ticker chạy ngang ở đáy banner.
  - Thêm 2 lời chào mới (giới thiệu /status và mẹo Ctrl+K).
- **Trang chủ**: bỏ hoàn toàn thẻ SERVER_MONITOR.EXE; SERVER_MONITOR chỉ còn xuất hiện trong **INDEX // MỤC LỤC** ở footer với số thứ tự **[8] Trạng thái hệ thống** (bỏ link trùng ở mục SYSTEM // LIÊN KẾT).

### Budget
- CSS 221.722 / 226.000 B, JS 676.622 / 680.000 B, bundle 40 / 40, hydration 0 / 2 / 14, test 45 file / 370 test.

## [6.3.0] — 2026-12-29 — Trang riêng /status cho SERVER_MONITOR.EXE

### Added
- **`src/pages/status.astro`** — trang riêng cho SERVER_MONITOR.EXE (không còn nhồi trong `<details>` ở rail trang chủ):
  - Hero CRT lớn: tiêu đề VT323, mô tả, CTA (Trang chủ / Các kênh / Bản đồ hệ thống), console tổng trạng thái với thanh 12 vạch tín hiệu, nút Quét Lại và đồng hồ đếm ngược tự quét 30:00.
  - **01 // Các kênh dịch vụ**: 5 thẻ lớn (grid 3 cột desktop, 1 cột mobile) với thanh 10 vạch tín hiệu, đèn trạng thái, nhãn mono, nhiệm vụ, khu vực/cơ chế và link trang gốc.
  - **02 // Sơ đồ hạ tầng**: sơ đồ flow Browser → Cloudflare Workers Edge → Supabase / Cloudinary / Google.
  - **03 // Ký hiệu tín hiệu** + **04 // Nhịp quét & phạm vi**: legend 5 trạng thái + ghi rõ nguồn dữ liệu, chu kỳ 30 phút, cam kết không lưu lịch sử/bịa uptime.
- **`src/lib/statusMonitor.ts`** — logic thuần tách khỏi UI: STATUS_CONFIG (match component Statuspage v2), STATUS_MAP dùng CSS variable token (không hex), findComponentStatus, computeOverall; **`tests/unit/statusMonitor.test.ts`** (3 tests) → 45 file / 370 test.
- Liên kết mới: footer (SYSTEM // LIÊN KẾT → Trạng thái hệ thống), MobileTabBar (Thêm), SystemPalette command `nav-status`, sitemap.xml (`/status`).
- Trang chủ: thay widget trong `<details>` bằng thẻ link gọn "SERVER_MONITOR.EXE — LIVE ↗" trỏ tới /status; xóa `ServerStatusWidget.astro` cũ.

## [6.2.0] — 2026-12-29 — Thiết kế lại SERVER_MONITOR (Trạm kiểm soát đường truyền)

### Changed
- **`src/components/ServerStatusWidget.astro`** viết lại phần trình bày theo phong cách terminal CRT (tham khảo status page dạng uptime-bar/signal, vaporwave status page, terminal dashboard):
  - **Hero tín hiệu** nền tối cosmic + scanline: dòng trạng thái tổng (`TẤT CẢ HỆ THỐNG ỔN ĐỊNH` / `MỘT SỐ DỊCH VỤ GIÁN ĐOẠN` / `CÓ SỰ CỐ HẠ TẦNG` / `KHÔNG KẾT NỐI ĐƯỢC API`), thời điểm quét, thanh 8 vạch tín hiệu tổng.
  - **5 kênh dịch vụ** dạng hàng terminal: số thứ tự, icon, tên, **thanh 6 vạch tín hiệu** (số vạch sáng theo mức ONLINE/DEGRADED/PARTIAL/OFFLINE/MAINT/ERROR), đèn trạng thái, nhãn mono; mỗi hàng là `<button>` có `aria-expanded`/`aria-controls` (bàn phím + screen reader), chi tiết mở dạng accordion nền tối với link trang gốc.
  - **Tab 02 HẠ TẦNG**: sơ đồ flow ASCII/box (Browser → Cloudflare Workers Edge → Supabase / Cloudinary / Google) thay cho danh sách thẻ cũ.
  - **Tab 03 HƯỚNG DẪN**: giải thích ký hiệu tín hiệu + tần suất cập nhật kiểu terminal.
  - **WINHELP32.EXE**: modal trợ giúp chuyển sang nền tối đồng bộ, đóng bằng Esc/backdrop, có `role="dialog"` + `aria-modal`.
- Dữ liệu vẫn 100% thật từ Atlassian Statuspage API v2 (Supabase/Cloudflare/Cloudinary); Google OAuth là liên kết ngoài (EXT); không bịa uptime/latency.
- Loại bỏ 4 mã hex hard-code trong `updateOverallBadge` (dùng lại `STATUS_MAP`), thêm `tabIndex`/`role=tab`/`aria-selected` cho tab.
- Dọn 9 màu primitive không còn dùng trong `primitives.json` (terminalGreen, vaporDarkEdge, vaporVoid, vaporDusk, vaporPlum, chromeSlate, uiGray, paperWhite, oliveAlias) → tiết kiệm CSS token, giữ CSS ≤ 226.000 B.

## [6.1.0] — 2026-12-29 — Footer mới "END_OF_TAPE" (bỏ AUDIO_DESK.EXE)

### Changed
- **Chân trang công khai** (`BaseLayout.astro`, `editorial.css`): bỏ `AUDIO_DESK.EXE` (CassettePlayer) khỏi footer, thay bằng footer biên tập mới lấy cảm hứng từ footer "large type / outlined wordmark" và index dạng terminal:
  - Băng hoàng hôn FOOTER.SYS thu gọn (dùng chung biến thể compact với admin).
  - Panel Win95 với mục lục đánh số `[1]…[7]` (Trang chủ, Triển lãm, Tạp chí, Mèo Vàng AI, Nghệ sĩ, Gửi tranh, Hệ thống), cột `[ ]` liên kết pháp lý/hệ thống (Điều khoản, Quyền riêng tư, Minh bạch AI, Báo cáo, RSS, GitHub) + thanh trạng thái `CYBERSERVER: ONLINE` kiểu ô tín hiệu.
  - Thẻ màu TEST CARD 8 màu (vaporwave palette), ghi chú bản quyền MIT/GitHub, nút CRT + GitHub.
  - Wordmark khổng lồ `LOVELY / YELLOWCAT` nền tối, gạch chéo + viền neon (aria-hidden).
  - Thanh dưới: bản quyền, "BEST VIEWED AT 1024×768", email, nút Quyền Riêng Tư.
- Dọn CSS chết (cassette/animation cũ, footer-art-wordmark) để giữ `css_total_bytes` ≤ 226.000 B (thực tế 225.645 B).
- Sửa lỗi `.mobile-tabbar` hiển thị cả trên desktop (unlayered `display:grid` đè `md:hidden` của Tailwind) — giờ chỉ hiện dưới 768px.

## [6.0.2] — 2026-12-29 — Sửa Marquee bị ẩn khi có banner thông báo

### Fixed
- `AnnouncementSlot.astro`: marquee, banner và popup hiển thị **độc lập** (trước đó v6 ưu tiên loại trừ `popup > banner > marquee` nên khi có banner đang phát thì marquee bị ẩn). Marquee luôn chạy ở đầu trang (fallback LIVE.SYS khi không có announcement type=marquee), banner riêng bên dưới, popup một lần/session.

## [6.0.1] — 2026-12-28 — v6 hoàn thiện tồn đọng

### Added
- **RetroDataGrid** (`src/ui/kernel/RetroDataGrid.astro`): khung bảng dữ liệu admin dùng chung (region cuộn ngang có nhãn, focus ring), áp dụng cho 5 bảng: users (2 bảng), comments, articles, analytics.
- **Chế độ DENSE**: lệnh "Chế độ xem DENSE" / "Mật độ COMPACT" trong SystemPalette + CSS `html[data-density="dense"]` (preference `density` thêm giá trị `dense`).
- **Tests**: `retroImage.test.ts`, `systemPalette.test.tsx`, `manifest.test.ts`, `preferenceMigration.test.ts`, `fontPolicy.test.ts` → 44 file / 367 test.
- **Gate CI**: thêm bước Gate 6b `npm run check:design` vào `.github/workflows/deploy.yml`. Artifact `artifacts/a11y-audit.json` (audit 8 route × 3 viewport).

### Changed
- **Gộp font variable**: JetBrains Mono 500/700 trùng byte với 400 (variable font) → còn 6 file woff2, 6 @font-face (`font-weight: 400 700`).
- **Dọn CSS mồ côi** (input-vapor/textarea-vapor/select-vapor/btn-neon-primary/vapor-grid-bg/skeleton-win/progress-vapor/cv-auto…) → CSS build 223.436 B, **ratchet `css_total_bytes` trở lại 226.000 B** (D7 hoàn tất, W-10 resolved).
- **Ảnh**: artists, profile, admin analytics/submissions/trash chuyển sang `RetroImage` (Cloudinary transform/srcset).
- **Gallery**: ẩn SYSTEM_STATUS.LOG trên mobile (<640px); trì hoãn realtime subscription của GalleryGrid tới idle (`requestIdleCallback`, timeout 2,5s).
- **A11y**: thêm aria-label cho 3 select WordPad; aria-label + kích thước avatar RealtimeComments; thêm h1 sr-only cho /submit; nút Win95 tối thiểu 26px (WCAG 2.5.8), select toolbar 24px, link footer/section 24px; footer Privacy button; chống overflow nội bộ pixel-text/aii-step.
- **Audit tự động (Chromium 320/390/1440, 8 route)**: 0 tràn ngang root, 0 exception, 0 ảnh thiếu alt, 0 control thiếu tên, 0 heading thiếu; còn lại: link văn bản inline (miễn trừ WCAG 2.5.8), 2 phần tử internal overflow ở /artists, 2 aii-step ở /ai desktop.

### Notes
- 3 file chết `Win95Window.tsx`, `SearchModal.tsx`, `NotificationBell.tsx` vẫn bị tiến trình trên máy giữ khóa file (EPERM) — không import, có thể xóa thủ công.

## [6.0] — 2026-12-27 — v6 "CATALOG OASIS" (ADR-0005, triển khai Phase 0–7)

### Added
- **ADR-0005** (`docs/adr/ADR-0005-v6-catalog-oasis.md`) chốt hướng A (nội dung biên tập nền tối) + B (vỏ thu gọn), C (DENSE) để sau; quyết định D1–D9.
- **Gate mới**: `scripts/check-design-system.mjs` + `npm run check:design` (biến CSS chưa định nghĩa, hex trong `<style>`, contrast semantic) + `artifacts/ui-design.json`; `scripts/lib/ui-gates.mjs` (helper thuần, test được); `tests/unit/ui-gates.test.ts`, `tests/unit/toastService.test.ts`.
- **Token DTCG 2025.10**: `primitives.json`/`semantic.json` chuyển sang `$type`/`$value`/`$description`, schema `/2`; thêm font `retro`/`display`/`reading`/`ui`, `text.hero`, role `focus-ring`/`overlay-backdrop`/`border-strong`/`border-subtle`/`status-info`; `textMuted` nâng `#9480b5` (≥4.5:1); 27 cặp contrast tự kiểm.
- **Font tự chủ** (`public/fonts/`, `src/styles/fonts.css`, OFL): JetBrains Mono 400/500/700 + VT323 400 (latin/latin-ext/vietnamese); bỏ toàn bộ Google Fonts CDN.
- **CSS tách module**: `base.css`, `components.css`, `editorial.css`, `fx.css`, `accessibility.css`, `shell.css` + `@layer` order đầu `global.css`.
- **Shell v6**: `ShellRuntime` (một `client:idle` duy nhất) gồm `SystemPalette` (gộp SearchModal + CommandPalette, Ctrl/Cmd+K), `DialogHost`, `ToastHost` + `toastService`, `NotificationCenter`; `WMHost` chỉ admin (`wm={true}`).
- **Preference v2**: `heroMode` (`canvas|video|off`), migrate `v1`/`vapor_crt_mode`/`hero-video-paused`, `data-hero-mode`; `data-fx` thực thi trong CSS/JS (`off` tắt animation/canvas/CRT; `low` tắt hiệu ứng nặng).
- **Mobile**: `MobileTabBar` (5 tab dưới, sheet "Thêm" dùng Popover API); header gọn không drawer; nút CRT ở footer đi qua `preferenceStore`; audio deck chuyển vào footer (không nổi đè nội dung); consent gọn hơn.
- **Thông báo**: `AnnouncementSlot` render `server:defer`, một dải duy nhất theo ưu tiên popup > banner > marquee; `BaseLayout` không còn `await` Supabase trước HTML.
- **Nội dung**: trang `/articles` (mục lục tạp chí, trước đây 404); trang chủ masthead biên tập + CTA + Spotlight + Journal + ARCADE gọn; trình đọc bài có ảnh bìa Cloudinary transform/srcset (hết PNG 6,16 MB), thanh WordPad cuộn ngang trên mobile, sửa `article.id`, sửa tràn ngang 6 px; /about & /ai hết tràn hero, token hóa 49 hex trong `<style>` (về 0).
- **Ảnh**: `RetroImage` transform cả `src` lẫn `srcset`; dùng cho bài viết, `/articles`, gallery detail, lightbox filmstrip, RibbonCard, Spotlight, LazyImage.
- **PWA tối thiểu**: `public/manifest.webmanifest`, icon SVG 192/512, `og-default.svg`, `theme-color`, `<link rel="manifest">`.
- **Bảo mật (D9)**: xóa `CLOUDINARY_API_KEY` khỏi `wrangler.jsonc` (thay bằng Cloudflare secret `wrangler secret put CLOUDINARY_API_KEY`; khóa cũ đã từng bị commit nên cần xoay khóa mới).

### Changed
- `check-budgets.mjs`: hydration quét toàn bộ `src/` (bỏ comment) + kiểm `bundle_files`; ratchet `client:load 0`, `client:idle 2`, `bundle_files 40`; `css_total_bytes` tạm 250.000 B theo D7 (sẽ ratchet lại 226.000 B khi CSS giảm).
- `check-ui-policy.mjs`: đếm hex trong `<style>` (baseline 0), kiểm hạn allowlist; ratchet hex markup 142 → 130.
- `UserManagementActions` dùng `toastService` thay toast inline.
- Touch target: token `touch.sm` 24px, `.win95-btn` min-height 24px, nút titlebar 24px, `outline: none` = 0, thêm `@media (forced-colors: active)`.

### Gates
- `npm run typecheck` pass · `npm test` 39 file / 350 test pass · `npm run lint` pass (0 warning) · `npm run stylelint` pass · `npm run build` pass · `npm run policy:ui` pass (130/130, style 0/0) · `npm run budget:ui` pass (JS 676.536/680.000 B, chunk 208.309/210.000 B, CSS 229.678/250.000 B, bundle 40/40) · `npm run check:design` pass (0 undefined var, 0 style hex, 0 contrast fail).
- Probe Chromium local 7 route × 2 viewport: 0 tràn ngang, 0 exception; 1–4 island/trang (shell + page), Ctrl+K mở đúng 1 SystemPalette.

### Còn lại / chưa làm trong đợt này
- DataGrid admin dùng chung (mới chuyển toast; bảng admin vẫn markup riêng), một số `<img>` phụ ở admin/profile chưa chuyển hết sang `RetroImage`.
- GalleryGrid trì hoãn realtime subscription tới idle; Lighthouse/axe audit thủ công; DENSE mode.
- CSS 229.678 B > 226.000 B nên giữ trần tạm 250.000 B (D7); 3 file chết (`Win95Window.tsx`, `SearchModal.tsx`, `NotificationBell.tsx`) không import nhưng bị tiến trình khóa file nên chưa xóa được.
- Chủ dự án cần xoay khóa Cloudinary và đặt `wrangler secret put CLOUDINARY_API_KEY` trước khi deploy.

## [5.12] — Tuân thủ pháp lý 2026 (Luật BVDLCN 91/2025, Luật AI 134/2025, NĐ 17/2023)

### Added
- **Trang công khai mới**: `/privacy` (`src/pages/privacy.astro`), `/ai-disclosure` (`src/pages/ai-disclosure.astro`), `/login` (`src/pages/login.astro`), `/report` (`src/pages/report.astro`).
- **Consent Management**: `src/lib/consent.ts` + `src/components/ConsentBanner.astro` chặn Google reCAPTCHA và Web Vitals telemetry trước khi người dùng opt-in; nút `⚙️ Quyền Riêng Tư` ở footer.
- **Quyền dữ liệu cá nhân**: `/api/account/export` (xuất JSON), `/api/account/delete` (xóa Cloudinary + RPC `delete_own_account` cascade + email xác nhận) tích hợp vào `ProfileEditor.tsx`.
- **Minh bạch AI & Bảo vệ BYOK**: Banner AI disclosure đầu phiên, nhãn `🤖 NỘI DUNG DO AI TẠO` & nút báo cáo trên từng phản hồi AI, modal xác nhận trách nhiệm & khuyến nghị Free Tier trước khi lưu BYOK, tự động dọn phiên AI quá 6 tháng tại `/api/ai/sessions`.
- **SQL & Tài liệu vận hành**: `supabase_sql/legal_compliance_2026.sql`, `docs/runbooks/incident-response.md`, và hồ sơ quản trị nội bộ trong `tailieu/`.
- **Unit tests**: `tests/unit/consent.test.ts` (4 tests) & `tests/unit/accountCompliance.test.ts` (6 tests).

### Changed
- Cập nhật `/terms`, `/ai-security`, `/ai` và `AiChatStation.tsx` thống nhất thời hạn lưu trữ AI tối đa 6 tháng, tách bạch SLA bản quyền 72h với thông báo sự cố dữ liệu 72h, và bổ sung giấy phép UGC giới hạn.
- `SubmissionWizard.tsx` + `/api/submissions`: thêm cam kết bản quyền bắt buộc, nhãn `ai_generated`, honeypot và fallback rate-limit khi người dùng từ chối reCAPTCHA.
- Ratchet `artifacts/ui-budgets.json`: `js_total_bytes` `660000` → `680000`, `css_total_bytes` `192000` → `195000`, `test_files_min` `20` → `36` (giữ nguyên giới hạn hydration và largest chunk).

## [5.11.1] — Fix Gate 7 UI budget sau mobile touch controls

### Fixed
- Ratcheted `css_total_bytes` from `191000` to `192000` after the mobile Pong/Snake UI added deliberate safe-area, touch-action, D-pad, pause/restart, and accessibility styles. JS and hydration ceilings remain unchanged; Gate 7 stays a hard deploy blocker.

## [5.11] — Admin Thư viện Ảnh: quick-filter + sửa nút đè (MEDIA.UI v2)

### Added
- **Quick-filter chips** đầu trang: 🌐 TẤT CẢ / 🟢 ĐANG DÙNG / 🔴 MỒ CÔI (n) — giữ nguyên mọi bộ lọc khác (từ khoá/thư mục/kích thước/ngày/sắp xếp), active ring tím, chip Mồ Côi hiện số lượng trang hiện tại. Filter cũ vẫn còn trong form nâng cao.

### Fixed (nút đè lên nhau)
- Card ảnh: checkbox chọn + nút ℹ️ + badge tình trạng chuyển từ absolute đè-ảnh → **header row in-flow** trên ảnh (không che mất góc ảnh nữa).
- Modal chi tiết (FILE_PROPERTIES.EXE): `max-h-90vh + overflow-y-auto` — không tràn màn hình nhỏ; 4 nút copy chống tràn chữ (`whitespace-nowrap + ellipsis`), grid 1 cột trên mobile.
- Bulk-bar: gap-y + shrink-0 — nút XÓA không bị bóp chữ khi wrap mobile.


## [5.10.1] — fix PONG: "đứng im vẫn thắng" (CPU difficulty overhaul)

### Fixed
- **Root cause**: CPU bám bóng MỖI frame kể cả khi bóng bay về phía người chơi → đoán trước vị trí + score thấp chặn được hầu hết bóng; serve luôn velY=0 thẳng giữa dễ chặn; vòng lặp: velY tích luỹ mỗi cú chặn → CPU miss → P1 điểm đều đặn mà không cần di chuột.
- CPU giờ **chỉ track khi bóng bay về phía mình** (`velX > 0`), bóng đi xa thì **drift về giữa** chuẩn bị — hành vi người chơi thật.
- **Serve góc ngẫu nhiên** (velY ±1.6) — hết bóng thẳng đoán được.
- **Rubber-band skill**: hệ số bám `0.085 + score×0.004` (cap 0.13) — càng ghi điểm CPU càng khó.
- 4 test mới chặn class bug: CPU không track khi bóng đi xa, track khi bóng đến, skill tăng theo điểm, serve luôn có góc. 15 Pong tests (308 tổng).

### Changed
- Hướng serve sau khi P1 ghi điểm: về phía thua (P1 giao lại — chuẩn Pong).


## [5.10] — ARCADE v3: attract-mode minh hoạ sống động + dock full-width

### Added
- **Attract-mode Canvas2D** trên mỗi card game (như màn attract máy arcade thật):
  - 🏓 PONG.SYS: 2 AI đối đánh thật (bám bóng giới hạn tốc độ, tăng tốc 3%/cú, serve lại) trên nền hoàng hôn + lưới synthwave + net đứt + glow + scanline.
  - 🐍 SNAKE.EXE: AI tham lam tự lái đi ăn ⭐ (né tường/thân, tự hồi sinh sau khi thua), rắn neon có mắt, lưới tím pulse.
  - Hiệu năng: **IntersectionObserver chỉ render card đang trong viewport** + pause khi tab ẩn — 0 CPU khi không nhìn thấy.
- Card: icon lớn glow ở giữa canvas demo + title/desc bên dưới.

### Changed
- **Dock full-width**: `max-width 900px flex` → **grid 2 cột chiếm trọn chiều ngang container** — hết hụt hai bên.
- Mobile ≤640px: 2 cột giữ nguyên, icon thu 26px, ẩn mô tả.


## [5.9] — ARCADE v2: Canvas2D sinh động + full-width widescreen

### Changed
- **Widescreen 16:9**: canvas 640×480 → **960×540**; cửa sổ overlay `min(92vw, 860px)` → `min(96vw, 1280px)`; PONG tốc độ scale (start 6.3, CPU_MAX 4.6, phím 9, velY-max 10.5); SNAKE lưới 20×15 → **32×18** (cell 30px). Core + test chuẩn hoá theo hằng số (PONG_W/2...) — hết hardcoded.
- **PONG canvas sống động**: 12 sao nhấp nháy sin 3 màu, mặt trời glow "thở" + sọc cắt, lưới synthwave chạy vô hạn về phía người xem, **trail bóng** mờ dần 14 điểm, paddle + bóng **shadowBlur neon** (flash tăng đột biến khi chặn — `state.flash` decay 0.88/step), score to giữa trời, scanline CRT.
- **SNAKE canvas sống động**: lưới pulse alpha, thân rắn **sóng sáng** chạy theo index+thời gian, đầu rắn có **mắt xoay theo hướng di chuyển**, ⭐ phồng/xẹp + nghiêng lắc, game-over nhấp đỏ dịu, scanline CRT.
- mouseY scale theo chiều cao canvas mới (540).

### Notes
- Màu render hex đều trùng giá trị token vapor (policy hex xanh).
- Gameplay unchanged — mọi thay đổi chỉ render/widescreen; 304/304 tests (cores test theo hằng số).


## [5.8] — VIEWPORT.SYS: tối ưu diện tích trang chủ (PC + Mobile)

### PC
- Navbar tray gọn: bỏ badge SYS_V2.0, nút Gửi Tranh/Người Dùng trùng lặp, brand còn 1 dòng.
- Hero: bỏ 3 sticker trang trí, py-8→py-5/6 — nội dung chính lên sớm hơn.
- Bỏ FEATURED STRIP + DANH MỤC + GitHub box (nhân bản journal/spotlight/navbar/footer) — index -7.8KB markup, bỏ 2 query Supabase thừa (2 round-trip ít hơn).
- Grid 12 cột: màn ≥1280px (xl) content chiếm 9/12 (trước 8/12) — bài viết + tranh rộng hơn.
- CTA đỏ bỏ hotline giả "1-800-VAPORWAVE", padding gọn.

### Mobile
- **Đảo thứ tự DOM**: nội dung chính (bài viết/spotlight) hiển thị TRƯỚC widget hệ thống + CTA (order-1/2, khôi phục lg).
- ARCADE card compact ≤640px: art 92→56px, ẩn mô tả, card 2 cột ngang — tiết kiệm ~250px cuộn.

### Kết quả
Hero nét → ARCADE gọn → ngay nội dung bài viết/tranh (mobile), spacing thưa hơn (mb-8→mb-6, space-y-8→6), mọi thứ còn truy cập đủ (drawer + footer).


## [5.7] — ARCADE.SYS: 2 game retro toàn màn hình + dọn Sliced Sun

### Added
- **ARCADE.SYS DOCK** trên trang chủ: 2 "đĩa game" Win95 — click mở **overlay toàn màn hình** (Esc/✕ đóng, focus trả về nút mở, pause khi tab ẩn).
  - 🏓 **PONG.SYS — Vapor Pong**: paddle chuột/mũi tên, CPU bám bóng, mỗi cú chặn bóng nhanh hơn 4.5%; nền hoàng hôn sọc + mặt trời sọc + lưới synthwave + net đứt đoạn; điểm = số lần bóng qua CPU, BEST lưu localStorage.
  - 🐍 **SNAKE.EXE — Neon Snake**: lưới 20×15 phát sáng, mồi ⭐, chặn quay đầu 180°, chạm tường/thân = game over (Space chơi lại); rắn gradient xanh lục/xanh dương neon.
- Pure cores `src/lib/games/{pongCore,snakeCore}.ts` + **22 test** (304/304 tổng) — physics test 100% không DOM.
- Canvas màu hex **trùng giá trị token** vapor (policy hex vẫn xanh).

### Removed
- `<!-- Vaporwave Sliced Sun -->` trên hero + `.vapor-sun` CSS (Pixel Reveal Title đã đủ — yêu cầu user).

### Notes
- CSS budget 189k→191k (+1.2KB arcade CSS, lý do trong commit).


## [5.6] — FOOTER.SYS: footer nghệ thuật hoàng hôn (public + admin)

### Added
- Băng nghệ thuật vaporwave cuối trang (CSS-only, 0 hex mới): **mặt trời sọc lặn** + **lưới phối cảnh chạy** + **sao lấp lánh** + **wordmark chrome gradient** + **dòng terminal neon** `> FOOTER.SYS LOADED` với con trỏ nháy.
- Public (BaseLayout): băng 150px trên 3 dải Win95 cũ — cấu trúc links/usability giữ nguyên.
- Admin (AdminLayout): variant compact 96px + chips trạng thái (CONTROL PANEL / MIT / 1024x768 / NET).
- `prefers-reduced-motion` tắt mọi animation.

### Notes
- CSS budget 187,000 → 189,000 bytes (+2KB chủ đích cho art CSS, lý do trong commit).
- Sự cố quy trình: 1 lần BaseLayout bị truncate 0-byte do lỗi encoding param trong tool write (anchor-assert đã chặn ghi rác; khôi phục từ HEAD, SHA verify khớp 100%).


## [5.5] — ANNOUNCE.FX v2: thông báo nâng cao (màu + ký hiệu + hiệu ứng)

### Added
- Admin chọn cho mỗi thông báo: **accent** (6 màu token vapor: pink/blue/purple/green/yellow/orange), **icon** (12 ký hiệu + Auto theo kênh), **hiệu ứng chữ** (neon glow / chromatic CRT / rainbow / blink).
- 3 cột mới `accent/icon/fx` (nullable — `supabase_sql/announcements_fx.sql`); NULL = hành vi mặc định cũ, backward compatible.
- PREVIEW.ALL 3 khung phản ứng live theo accent/fx/icon ngay khi chỉnh form.
- Banner/popup: khi có FX, title thành "màn hình CRT mini" nền tối — giữ tương phản trên nền Win95 sáng.
- 16 test mới (9 utils + 7 jsdom preview wiring) — 282/282.

### Notes
- CSS budget 185,000 → 187,000 bytes (+2KB chủ đích cho fx CSS, ghi lý do trong commit).
- Mọi hiệu ứng động tôn trọng `prefers-reduced-motion`; màu 100% token (không hex mới).


## [5.2] — Tích hợp ESLint đầy đủ (hardening)

### Changed
- `react-hooks/exhaustive-deps` warn → **error** (deps sai = closure cũ = bug state thật; 0 vi phạm từ v5.1).
- Bật lại `jsx-a11y/click-events-have-key-events` + `no-static-element-interactions` cho `.astro` — probe 48 file = 0 warning.
- `reportUnusedDisableDirectives: "error"` — eslint-disable chết = error ngay tại lint (ratchet không đếm được message ruleId=null).
- Thu hẹp override `no-console`: `src/lib/**` quá rộng → 5 file lib server-only cụ thể (supabaseBrowser/a11y/aiCrypto/markdown/siteKnowledge chạy ở browser islands, giờ chịu rule frontend).
- Bỏ `astro.config.mjs` khỏi ignores (lint sạch 0 message).
- **Ratchet per-rule**: logic tách vào `scripts/lint-baseline-core.mjs` (+ `.d.mts`) dùng chung check/update/test — update-lint-baseline từ chối khi BẤT KỲ rule nào tăng, kể cả khi tổng giảm (lỗ hổng cũ: chỉ so tổng — rule A tăng 1→2 + rule B giảm 3→1 vẫn được ghi nhận).

### Fixed
- 4 bug a11y thật trong admin .astro (label không associate control): users.astro ×3 (u-search/u-role/u-status), comments.astro "Lý do xóa" (id theo `comment.id` vì form lặp mỗi comment).
- Comment config stale ("v5 hotfix gate") cập nhật theo trạng thái v5.2; WindowFrame disable exhaustive-deps thêm lý do mount-only.

### Docs
- WAIVERS: W-8 → resolved; thêm W-9 (label rule off cho .astro — false-positive parser, bằng chứng probe 21/21).
- Kế hoạch + kết quả: `tailieu/Ke_hoach_tich_hop_ESLint_day_du_v5.2.md`

## [5.1] — Dọn nợ ESLint hoàn thành

### Xóa bỏ
- **ESLint debt 472 → 0 problems** (0 errors + 0 warnings) qua 11 batch có kế hoạch (`tailieu/Ke_hoach_du_nha_ESLint_397_warnings_v5.1.md`): unused-vars 50→0, no-console policy 58→0, form labels 46→0, keyboard a11y 28→0, no-explicit-any ~200→0 (6 sub-batch).
- Ratchet `artifacts/lint-baseline.json` về **0** — mọi warning mới sẽ fail CI ngay từ đây.

### Fixed
- ~8 bug type thật bị `any` che: `clampTemperature(0)`→0.7, `verifyData.score` undefined so NaN, stream signature thiếu `error?`, `ban_reason` undefined vào URL, `.message` trên unknown ×30+, WindowFrame hooks thứ tự, SearchModal `sectionHeaderClass`, `setIsE2EELoading` typo.


Toàn bộ nâng cấp giao diện theo kế hoạch `tailieu/Ke_hoach_nang_cap_Giao_dien_v5_ULTIMATE_OVERENGINEER.md`.
Mỗi phase đều qua 5 gates: test · tokens:check · stylelint · build · policy:ui.

## [v5.0.0] — 2026-08-31

### Phase 0 — Nền móng
- ADR-0001..0004; ESLint 9 flat (AST rule chặn alert/confirm), Stylelint, Prettier, Vitest, .editorconfig
- `scripts/ui-audit.mjs` baseline: 873 hex, 1.603 arbitrary, 369 inline styles, 24 alert/confirm, 14 client:load
- `outDir` dist→build (né file `.assetsignore` bị khóa quyền)

### Phase 1 — Design Token Pipeline + Retro Kernel
- Token DTCG (`primitives.json` + `semantic.json`, 3 mode catalog/crt/access) → `@theme` gen (utility Tailwind tự động đầy đủ)
- Contrast WCAG 12/12 pass (6.67–16.01); prebuild gate `tokens:check`
- Kernel: RetroButton, dialogStack/dialogService/DialogHost (focus trap), confirmDelegate `data-confirm`
- Migrate **24 → 0** alert/confirm; codemod 266 class hex→token; ratchet policy 142
- Demo `/dev/kernel` + `src/ui/MIGRATION.md`

### Phase 2 — Preference Store + AppShell
- `preferenceStore` (`lyc_prefs_v1`, BroadcastChannel, migration legacy `vapor_crt_mode`)
- `fxAbility` (off/low/medium/high) + `AppShell.astro` mount 2 layout; client:load **14 → 4**
- Hero video policy (save-data/reduced-motion/mobile); `mediaPolicy.ts`

### Phase 3 — WM/95 + Command Palette
- `windowStore` reducer (snap 8 vùng, z-order), WindowFrame (Pointer Events drag/resize + Alt+F4), Taskbar, WMHost
- Command registry + CommandPalette (Ctrl+K) + keyboardManager + 8 default commands

### Phase 4 — Gallery Exhibition OS
- `galleryTransform` (zoom/pan/rotate/flip) + `galleryQuery` (process/shouldRefetch/SortMode)
- GalleryLightbox refactor; LazyImage srcset Cloudinary; GalleryGrid debounce realtime

### Phase 5 — Reading OS (WordPad)
- `wordpadState` (zoom clamp 70–150), `commentTree` (MAX_DEPTH=3), `readingProgress`, `particleBurst`
- `[slug].astro` WordPad script ~370 dòng → ESM module

### Phase 6 — AI Chat Cockpit
- `aiPersonaData` (4 persona + prompts), `aiStreamCore` (SSE parsing + fallback + classifiers), `aiMarkdown` (**fix XSS: escape trước format**)
- Fix `clampTemperature(0)` nuốt giá trị 0; AiChatStation 2.454 LOC giảm 123→110KB

### Phase 7 — Admin Control Panel 98 v2
- `adminTable` pure module: parsePage/calcPage/buildAdminUrl/selection/multi-token search/sortByKey vi-locale (24 tests)
- Retrofit comments/users/articles; **chặn 1 crash thiếu import trước deploy** (scan usage↔import)

### Phase 8 — Performance / A11y / Resilience
- ErrorBoundary kernel — wrap AiChatStation (CAT_AI.EXE) + GalleryGrid (GALLERY_GRID.EXE); fallback Win95 BSOD-mini + THỬ LẠI
- Web Vitals telemetry **0 deps**: LCP/CLS/INP qua PerformanceObserver, no-PII (safePath/compactUA/sid hash), sampling 10%, sendBeacon
- `/api/ui-telemetry` (rate-limit 30/min/IP, insert-only) + `supabase_sql/ui_telemetry.sql` (RLS anon-insert/admin-select)
- `.cv-auto` content-visibility; aria-live ReactionBar

### Phase 9 — Visual QA + Launch
- `check-budgets.mjs` ratchet (JS 650KB/660KB, CSS 181KB/185KB, hydration load≤4/idle≤6/visible≤16, test files≥20)
- Route matrix smoke production 19 routes (16 public 200, redirect-pattern 2, 404 đúng)
- Demo `/dev/kernel` mở rộng (ErrorBoundary live crash/recovery)
- Dọn file mồ côi (WindowManagerProvider, focusScope); rollback runbook + dogfood checklist + waivers

### Hotfix production (trong quá trình)
- fix(ci): deploy.yml trỏ dist→build
- fix(ssr): thiếu import AppShell trong BaseLayout (ReferenceError trên Worker)
- fix(ui): getServerSnapshot cho useSyncExternalStore
- fix(ui): snapshot cache preferenceStore/commands (React #185)
- fix(gallery): thiếu import galleryQuery ở GalleryGrid (SSR crash /gallery) + smoke test chặn
- fix(ui): token gen `@theme` thay `:root` — utility Tailwind sinh đủ; bubble user AI gradient rõ ràng
- fix(ci): `.gitignore` bỏ ignore `artifacts/` — budget gate CI thiếu ui-budgets.json (ENOENT trên runner)- fix(gallery): GalleryLightbox thiếu import VISUAL_FILTERS — lightbox crash /gallery khi mở ảnh (re-export không tạo biến local); + jsdom test chặn đường code filter
- fix(a11y): SearchModal `sectionHeaderClass` chưa từng được định nghĩa — Ctrl+K crash khi có kết quả (bug tồn tại từ trước v5, TS gate bắt)
- fix(ai): AiChatStation `setIsE2EELoading` typo (crash nút MỞ KHÓA), xóa type ModelUsage trùng lặp, return failure thiếu model/durationMs
- fix(ui): WindowFrame import WindowEntry sai nguồn; windowStore restore action thiếu id; windowRuntime rect fallback; preferenceStore casts; SubmissionWizard `class=` → `className=` (nút đăng nhập mất style)
- fix(api): 5 file API thêm return type AuthResult — TS narrow `"error" in auth` hoạt động; ambient types cloudflare:sockets/workers; tsconfig types [node]
- chore: script `typecheck` (tsc --noEmit 78→0 lỗi) — gate khuyến nghị chạy tay trước push- ci: deploy.yml tái cấu trúc thành pipeline 8 bước có chú thích đầy đủ — checkout → npm ci (lockfile) → 7 gates (typecheck/test/lint/stylelint/build/policy/budget) → deploy; typecheck giờ là gate 1 chặn class lỗi thiếu import ngay trên CI