# LOVELYYELLOWCAT UI/UX v6 — "CATALOG OASIS"

> **Trạng thái:** Kế hoạch — chưa triển khai mã nguồn (7 gate CI hiện tại đều xanh tại HEAD)  
> **Ngày lập:** 2026-12-27 (UTC+7)  
> **Repository:** `D:\lovelyyellowcat` · branch `main` · HEAD `3ded6aa` (`Add three v6 redesign concept sketches`)  
> **Phạm vi:** tầng UI/UX, design system, shell, ảnh, font, độ đo, accessibility và các gate giao diện. Không đổi nghiệp vụ dữ liệu (Supabase/Auth/AI/Cloudinary/Admin logic) nếu không có ADR riêng.  
> **Kế thừa:** `docs/redesign-v6/TOM_TAT_CONG_VIEC_VA_BUOC_TIEP_THEO.md`, `docs/redesign-v6/sketches/README.md`, `tailieu/Ke_hoach_nang_cap_Giao_dien_v5_ULTIMATE_OVERENGINEER.md`.  
> **Cách đo trong tài liệu này:** số tĩnh đếm từ cây `src/` tại HEAD ngày 27/12/2026; số runtime đo lại bằng Chromium headless (cache tắt) và build mới cùng ngày. Nguồn ghi ngay cạnh từng bảng.

---

## 0. Tóm tắt điều hành

V6 đưa LovelyYellowCat từ "nhiều lớp retro chồng lên nhau" về **một tạp chí nghệ thuật biên tập đặt trong một vỏ hệ điều hành duy nhất**: mặt nội dung theo hướng **A — CATALOG.96** (biên tập, ưu tiên đọc/quét), vỏ theo hướng **B — OASIS DESKTOP** nhưng thu gọn còn một thanh trên cùng ở desktop và thanh tab dưới ở mobile, còn **C — NEON TERMINAL** được giữ làm chế độ **DENSE** tùy chọn sau khi nền đã ổn định. Hướng này giữ bản sắc neon/Win95/CRT đã có, nhưng bỏ phần chrome cạnh tranh với nội dung và gộp các hệ trùng lặp đang làm site nặng và khó nhất quán.

Khảo sát mới xác nhận các lỗi cụ thể đang có trên mã hiện tại: hai `DialogHost` cùng mount trên trang công khai (mở một cảnh báo thì hiện hai hộp thoại), hai `SearchModal` nên `Ctrl+K` mở hai modal cùng lúc, `CommandPalette` không thể mở vì `initKeyboardManager()` không được gọi ở đâu, các biến `--font-retro`/`--font-display`/`--text-hero` không được định nghĩa khiến 248 chỗ dùng chúng (66 file `.astro`/`.tsx`) rơi về font/kích thước kế thừa, ảnh bìa bài viết trên site live là một file PNG 6,16 MB không được tối ưu, và bài viết tràn ngang 6 px ở 390 px. Kế hoạch này sửa các lỗi đó trước khi thay bề mặt.

Ngân sách bắt đầu từ **JS 675.189 B / 680.000 B**, **chunk lớn nhất 208.309 B / 210.000 B**, **CSS 220.296 B / 226.000 B**; hydration thực tế là **4 `client:load`, 5 `client:idle`, 14 `client:visible`** trong khi gate hiện chỉ nhìn thấy **0 / 1 / 14**. V6 giữ trần JS 680.000 B, đề xuất tạm mở CSS lên 250.000 B có thời hạn để hoàn tất migration rồi ratchet lại 226.000 B, và hạ hydration xuống **0 `client:load`, 1 `client:idle`, ≤ 16 `client:visible`**. Lộ trình gồm **8 phase (0–7)**; mỗi phase kết thúc khi toàn bộ 7 gate CI hiện có còn xanh.

---

## 1. Bằng chứng khảo sát

### 1.1 Tĩnh — khảo sát mã nguồn

#### 1.1.1 Stack, kích thước và điểm nóng

- **Stack:** Astro 7.2.2 (SSR), `@astrojs/cloudflare` 14.2.1, React 19.2.8, Tailwind CSS 4.3.3, TypeScript, Supabase, Cloudinary, Gemini.
- **`src/`:** 173 file gồm 56 `.astro`, 32 `.tsx`, 78 `.ts`, 3 `.css`, 3 `.json`, 1 `.md`; 1.521.226 byte; 35.256 dòng thô. `scripts/ui-audit.mjs` (đã bỏ comment) đếm **169 file / 32.979 LOC**.
- **Artifact cũ:** `artifacts/ui-baseline.json` ở HEAD ghi 137 file / 27.046 LOC — đã lạc hậu so với cây mã hiện tại; không dùng số trong artifact cũ làm baseline v6.
- **Trang và endpoint:** 35 trang `.astro`, 22 endpoint API `.ts`, 3 feed `.ts` (`robots.txt`, `rss.xml`, `sitemap.xml`) = **60 file route** trong `src/pages/`.
- **Top 10 file lớn nhất:**

| File | Dòng | Byte |
|---|---:|---:|
| `src/components/AiChatStation.tsx` | 2.283 | 117.390 |
| `src/styles/global.css` | 1.629 | 44.285 |
| `src/components/ai/AiIntroLanding.astro` | 946 | 39.528 |
| `src/components/GalleryLightbox.tsx` | 906 | 35.144 |
| `src/components/games/GameDock.astro` | 888 | 34.160 |
| `src/pages/articles/[slug].astro` | 880 | 34.933 |
| `src/components/ServerStatusWidget.astro` | 773 | 35.713 |
| `src/pages/about.astro` | 714 | 56.142 |
| `src/lib/emailNotification.ts` | 703 | 41.554 |
| `src/pages/admin/media.astro` | 630 | 31.975 |

#### 1.1.2 Design system, token và CSS

- **Token nguồn:** `src/ui/tokens/primitives.json` 443 dòng / 9.139 B; `semantic.json` 2.422 B; `token-allowlist.json` 418 B; `tokens.gen.ts` 3.749 B.
- **Nhóm primitive:** 70 màu, 14 khoảng cách, 4 `touchTarget`, 4 `radius`, 11 `zIndex`, 5 `duration`, 2 `easing`, 4 `font`, 3 `shadowGlow`.
- **Semantic:** 18 role, 3 mode `catalog | crt | access`. Chỉ 5 role khác nhau giữa các mode (`surface-panel`, `surface-raised`, `surface-win`, `content-muted`, `chrome-bevel-dark`, `glow-level` — thực tế 6 role có override ở `access`, 1 ở `crt`); phần còn lại giống hệt `catalog`.
- **Định dạng token:** JSON dùng `{ "value": ..., "desc": ... }`, chưa theo DTCG 2025.10 (`$type`, `$value`, `$description`). `scripts/build-tokens.mjs` chỉ kiểm 4 cặp contrast × 3 mode = 12 phép kiểm.
- **Mức dùng semantic role:** ngoài `src/styles/tokens.gen.css`, gần như không component nào dùng `--role-*`; chỉ `src/ui/shell/snapGrid.css` có 3 chỗ. Các component vẫn dùng trực tiếp `--color-*`, hex và class Tailwind sinh từ primitive.
- **Biến CSS chưa định nghĩa (11 tên xuất hiện trong `var(--…)` nhưng không có khai báo `--x:` trong `src/`):** `--font-retro`, `--font-display` (không có khai báo ở bất kỳ file CSS/build nào), `--font-mono` (do Tailwind cung cấp nên vẫn chạy), `--text-hero`, `--color-state-error`, `--color-state-success`, `--z-toast`, `--z-modal`, `--vapor-cyan` (có fallback), `--glow-color` (có fallback), `--z-command` (chỉ nằm trong comment). Bảy tên gây lỗi thật: `--font-retro`, `--font-display`, `--text-hero`, `--color-state-error`, `--color-state-success`, `--z-toast`, `--z-modal`.
- **Hậu quả đo được:** `font-retro`/`font-display` xuất hiện **248 lần** trong 66 file `.astro`/`.tsx` (đếm tất cả lần khớp regex) nhưng build không sinh `.font-retro{` hay `.font-display{`; `var(--font-retro)` và `var(--font-display)` trả rỗng. Trên live, `getComputedStyle(document.documentElement).getPropertyValue('--font-retro')` và `--font-display` đều `""`; chỉ JetBrains Mono và VT323 được nạp, Press Start 2P không được nạp.
- **`src/styles/global.css`:** 44.285 B, 1.629 dòng; 36 hex, 68 `rgb()`, 13 `!important`, 14 `@keyframes`, 8 `:focus-visible`, 3 `outline: none` (dòng 405, 438, 990), 216 lần `var(--…)`, 13 `@media`, 1 `@container`; `@layer components` ở dòng 1133, `@layer utilities` ở dòng 1203. Không có khai báo thứ tự `@layer` đầu file.
- **`tokens.gen.css`:** 6.000 B, 172 dòng; `@theme` + `:root` + override mode. Không có token typography đầy đủ, border, elevation, focus-ring, motion class.
- **Hex trong `<style>` của 5 file `.astro` (gate hiện bỏ qua hoàn toàn):** `AiIntroLanding.astro` 18, `BannedNotice.astro` 16, `about.astro` 9, `UnauthorizedAccessNotice.astro` 5, `admin/announcements.astro` 3; tổng **51**.
- **CSS build mới (27/12/2026, `npm run build`):** 5 file, **220.296 B**: `global.*.css` 139.829 B, `about.*.css` 36.601 B, `ai.*.css` 26.828 B, `banned.*.css` 8.825 B, `unauthorized.*.css` 8.213 B.

#### 1.1.3 Kernel và markup cũ — mức độ thực dụng

| Thành phần | Nơi dùng thật (không tính `dev/kernel.astro`) | Kết luận |
|---|---|---|
| `RetroButton` | `BookmarkButton.tsx`, `RetroEmptyState.tsx`, `DialogHost.tsx` | Dùng rất ít so với **339** chỗ `win95-btn` |
| `RetroWindow` | Chỉ qua `Win95Window.tsx`; `Win95Window` **không được import ở đâu** | Kernel gần như không tham gia giao diện thật |
| `RetroImage` (React/Astro) | Chỉ `LazyImage.tsx` dùng `buildCloudinarySrcSet`; `RetroImage` không được trang nào import trực tiếp | 49 thẻ `<img>` theo `ui-audit`, 0 `srcset` |
| `RetroTable`, `RetroInput`, `RetroEmptyState` | Chỉ `dev/kernel.astro` | Chưa triển khai |
| `WMHost` / `wm95` runtime | `AppShell.astro` mount trên mọi trang; nguồn mở cửa sổ duy nhất là lệnh `MEOW_INFO.EXE` trong `defaultCommands.ts`; `registerWindowContent()` **không được gọi ở đâu** | Cửa sổ mở ra rỗng; taskbar chỉ hiện khi có cửa sổ |
| `src/ui/shell/WindowFrame.tsx` | **0 import** (WM thật dùng `src/ui/wm95/WindowFrame.tsx`) | Bản trùng cần xóa |
| `Win95Window.tsx` | **0 import** | Adapter chết; có thể xóa sau khi xác nhận lại |
| `win95-container` / `win95-btn` / `win95-header` | 149 / 339 / 118 lần (ui-audit mới) | Phần lớn giao diện vẫn là markup class trực tiếp |

**Các hệ cửa sổ/khung hiện song song:** `src/components/Win95Window.tsx`, `src/ui/kernel/RetroWindow.tsx`, `src/ui/wm95/WindowFrame.tsx`, `src/ui/shell/WindowFrame.tsx`, `src/components/CrtMonitorFrame.astro`, và markup tay `win95-container`/`win95-window`. V6 giữ **một** hệ WM cho admin/cửa sổ tiện ích (`src/ui/wm95/*`), **một** primitive tĩnh cho khung nội dung (`RetroWindow`), xóa phần chết, không đưa WM vào trang công khai.

#### 1.1.4 Các lỗi chức năng/giao diện cụ thể đã xác minh

| Mã | Bằng chứng | Ảnh hưởng |
|---|---|---|
| **F-01** | `BaseLayout.astro:161` mount `<DialogHost client:idle />`, trong khi `AppShell.astro:45` cũng mount `<DialogHost client:idle />` | Mỗi dialog nhân đôi DOM; trên live bấm "LƯU BÀI" thấy `MEOW_ALERT.EXE` xuất hiện 2 lần |
| **F-02** | `HeaderNav.astro` có `SearchModal client:load` ở dòng 97 (desktop) và 217 (mobile), cả hai luôn render; `NotificationBell client:load` ở dòng 100 và 146 | 4 `client:load` tĩnh (2 với khách) trên mọi trang; Ctrl+K mở **2** modal cùng lúc |
| **F-03** | `CommandPalette.tsx:22` đăng ký phím qua `registerShortcut`, nhưng `initKeyboardManager()` (`keyboardManager.ts:36`) không được gọi ở đâu | Bảng lệnh Ctrl+K không bao giờ mở được; island `CommandPalette` vẫn tốn JS |
| **F-04** | `global.css:642-644` dùng `var(--font-display)` và `var(--text-hero)` chưa định nghĩa; `global.css:181,199,221…` dùng `var(--font-retro)` chưa định nghĩa | 248 lần dùng `font-retro`/`font-display` trong 66 file không có tác dụng; hierarchy chữ phụ thuộc font kế thừa |
| **F-05** | `global.css:382,963,973` dùng `--color-state-error`/`--color-state-success`; `global.css:1047` dùng `--z-toast`; `global.css:644` dùng `--text-hero` — không có khai báo | Nút nguy hiểm, trạng thái lỗi/OK, skip-link và tiêu đề hero mất màu/kích thước/căn lớp |
| **F-06** | `articles/[slug].astro:219-399` có thanh WordPad 9 nhóm nút; trên 390 px ảnh chụp cho thấy thanh này chiếm gần hết màn hình trước nội dung | Nội dung bài viết bị đẩy xuống rất sâu trên mobile |
| **F-07** | `articles/[slug].astro:54-65` tạo `article` **không có `id`**, nhưng dòng 175 truyền `articleId={article.id}` vào `BookmarkButton` | Nút lưu bài nhận `articleId` không xác định |
| **F-08** | `articles/[slug].astro:406-410` render `<img src={article.cover}>` không transform, không `srcset`, không `width/height`; live tải PNG `jpdo4o92hl2udya2fqhv.png` 6.159 KB | Tổng payload ảnh bài viết 6.373.694 B; rủi ro CLS |
| **F-09** | `BaseLayout.astro:385-416` nút CRT đọc/ghi khóa cũ `vapor_crt_mode`; `preferenceStore.ts:31,62-85` chỉ migrate khóa cũ khi chưa có `lyc_prefs_v1`; `index.astro:311-337` đọc `parsed.uiMode` trong khi schema là `{schema,prefs}` | Hai công tắc CRT, hai nguồn preference, nút CRT ở footer không đồng bộ với `data-ui-mode`/`data-fx` |
| **F-10** | `fxBootstrap.ts:27,41` gắn `data-fx` và class `fx-*`, nhưng `rg` toàn `src/` không thấy selector CSS nào dùng `.fx-off/.fx-low/.fx-medium/.fx-high` hay `[data-fx]` (ngoài chính bootstrap và telemetry) | FXBudget không điều khiển hiệu ứng CSS; `VaporCanvasHero` chỉ đọc `prefers-reduced-motion`, không đọc `data-fx` |
| **F-11** | `NotificationBell.tsx:74` tạo `AudioContext` và phát tiếng khi có thông báo mới, không kiểm `preferences.sound`; dòng 183 dùng `z-[9999]` | Vi phạm tùy chọn âm thanh và z-index token |
| **F-12** | `defaultCommands.ts:15` điều hướng tới `/articles`, nhưng `src/pages/articles/` chỉ có `[slug].astro`, không có `index.astro` | Lệnh "Tạp chí — bài viết" dẫn tới 404 |
| **F-13** | `DialogHost.tsx:70` và `RetroWindow.tsx:82,89` viết `\u2715`/`\u25A1` trong text JSX | Hiển thị chuỗi `\u2715` thay vì ký tự ✕/□ (thấy trong DOM live sau khi mở dialog) |
| **F-14** | `BaseLayout.astro:49-65` `await` truy vấn `site_announcements` trước khi trả HTML; `ogImage` mặc định là URL Unsplash (`BaseLayout.astro:25`) | TTFB phụ thuộc Supabase mỗi request; ảnh OG phụ thuộc mạng ngoài |
| **F-15** | `src/styles/global.css:405,438,990` đặt `outline: none` cho input/textarea/select; không có `@media (forced-colors: active)` hay `prefers-contrast` trong `src/` | Rủi ro focus/forced-colors; cần thay bằng focus ring tương đương + fallback forced-colors |

#### 1.1.5 Inventory trang, shell và island

**Tổng quan layout:** 19 trang dùng `BaseLayout`, 12 trang dùng `AdminLayout`, 4 trang tự dựng HTML (`404`, `auth/callback`, `banned`, `unauthorized`).

**Hydration trên shell công khai (mọi trang `BaseLayout`):**
- `AppShell.astro:45-47`: `DialogHost` (`client:idle`), `CommandPalette` (`client:idle`), `WMHost` (`client:idle`).
- `BaseLayout.astro:161`: thêm một `DialogHost` (`client:idle`) — trùng.
- `HeaderNav.astro:97,100,146,217`: `SearchModal` ×2 (`client:load`) + `NotificationBell` ×2 (`client:load`, chỉ khi đăng nhập).
- Kết quả một trang công khai của khách: **6 island** (4 idle + 2 load); khi đăng nhập: **8 island** nền (4 idle + 4 load); bài viết thêm 3 visible → **9 island** (đo live: 9).

| # | File (`src/pages/…`) | Route | Layout | Island + hydration | Mặt chính |
|---:|---|---|---|---|---|
| 1 | `index.astro` | `/` | BaseLayout | Không có island riêng | Trang chủ: hero canvas/VHS, ARCADE, ServerStatus, CTA, bài nổi bật, Spotlight CRT |
| 2 | `articles/[slug].astro` | `/articles/:slug` | BaseLayout | `BookmarkButton:visible`, `ReactionBar:visible`, `RealtimeComments:visible` | Đọc bài trong WordPad, TOC/progress inline, reaction, bình luận |
| 3 | `gallery/index.astro` | `/gallery` | BaseLayout | `GalleryGrid:visible` | Triển lãm masonry, lọc/tìm/sắp xếp, lightbox |
| 4 | `gallery/[id].astro` | `/gallery/:id` | BaseLayout | `FavoriteButton:visible`, `ReactionBar:visible`, `RealtimeComments:visible` | Chi tiết tác phẩm + bình luận |
| 5 | `artists.astro` | `/artists` | BaseLayout | — | Danh sách nghệ sĩ |
| 6 | `ai.astro` | `/ai` | BaseLayout | `AiChatStation:idle` khi gate `ready` (hoặc `first-run` + `?start=1`) và không `?preview=1`; còn lại tĩnh | `AiIntroLanding` cho khách; chat E2EE cho người đã có khóa |
| 7 | `about.astro` | `/about` | BaseLayout | — | Dossier hệ thống, CSS riêng 36,6 KB build |
| 8 | `ai-security.astro` | `/ai-security` | BaseLayout | — | Thông tin E2EE |
| 9 | `ai-disclosure.astro` | `/ai-disclosure` | BaseLayout | — | Minh bạch AI |
| 10 | `bookmarks.astro` | `/bookmarks` | BaseLayout | — | Bài đã lưu |
| 11 | `favorites.astro` | `/favorites` | BaseLayout | `GalleryGrid:visible` | Tác phẩm yêu thích |
| 12 | `login.astro` | `/login` | BaseLayout | — | Đăng nhập Google |
| 13 | `privacy.astro` | `/privacy` | BaseLayout | — | Chính sách quyền riêng tư |
| 14 | `terms.astro` | `/terms` | BaseLayout | — | Điều khoản |
| 15 | `report.astro` | `/report` | BaseLayout | — | Trung tâm báo cáo |
| 16 | `submit.astro` | `/submit` | BaseLayout | `SubmissionWizard:visible` | Gửi tranh |
| 17 | `profile/edit.astro` | `/profile/edit` | BaseLayout | `ProfileEditor:visible` | Sửa hồ sơ, xuất/xóa tài khoản |
| 18 | `profile/[userId].astro` | `/profile/:userId` | BaseLayout | — | Hồ sơ công khai |
| 19 | `dev/kernel.astro` | `/dev/kernel` | BaseLayout | — | Bộ sưu tập demo kernel |
| 20 | `auth/callback.astro` | `/auth/callback` | Tự dựng | — | Callback OAuth (6 dòng) |
| 21 | `banned.astro` | `/banned` | Tự dựng + `BannedNotice` | — | Thông báo tài khoản bị chặn |
| 22 | `unauthorized.astro` | `/unauthorized` | Tự dựng + `UnauthorizedAccessNotice` | — | Thông báo 403 |
| 23 | `404.astro` | 404 | Tự dựng | — | Màn hình BSOD 404 |
| 24 | `admin/index.astro` | `/admin` | AdminLayout | — | Tổng quan Control Panel |
| 25 | `admin/articles/index.astro` | `/admin/articles` | AdminLayout | — | Quản lý bài viết |
| 26 | `admin/articles/new.astro` | `/admin/articles/new` | AdminLayout | `ArticleEditor:visible` | Tạo bài |
| 27 | `admin/articles/[id]/edit.astro` | `/admin/articles/:id/edit` | AdminLayout | `ArticleEditor:visible` | Sửa bài |
| 28 | `admin/submissions.astro` | `/admin/submissions` | AdminLayout | — | Duyệt tranh |
| 29 | `admin/comments.astro` | `/admin/comments` | AdminLayout | — | Kiểm duyệt bình luận |
| 30 | `admin/users.astro` | `/admin/users` | AdminLayout | `UserManagementActions:visible` ×2 | Quản lý người dùng |
| 31 | `admin/analytics.astro` | `/admin/analytics` | AdminLayout | — | Phân tích |
| 32 | `admin/announcements.astro` | `/admin/announcements` | AdminLayout | — | WinPopup Station |
| 33 | `admin/trash.astro` | `/admin/trash` | AdminLayout | — | Thùng rác |
| 34 | `admin/media.astro` | `/admin/media` | AdminLayout | — | Thư viện ảnh |
| 35 | `admin/settings.astro` | `/admin/settings` | AdminLayout | — | Cài đặt hệ thống |

**22 endpoint API:** `admin-users`, `articles`, `bookmarks`, `comments`, `favorites`, `notifications`, `profile`, `reactions`, `search`, `submissions`, `ui-telemetry`, `account/delete`, `account/export`, `admin/articles`, `ai/chat`, `ai/config`, `ai/keys`, `ai/messages`, `ai/sessions`, `auth/callback`, `auth/signin`, `auth/signout`.

---

### 1.2 Thời điểm chạy — đo site live

**Cách đo:** Chromium headless 1228, mỗi trang một target mới, cache tắt, viewport `1440×900 @1x` (desktop) và `390×844 @2x` + UA mobile (điện thoại), đo ngày 27/12/2026 trên `https://lovelyyellowcat.nongtiensonpro.workers.dev`. Consent chưa được chấp nhận để đo đúng lần đầu; `transferSize` của tài nguyên cross-origin (ví dụ Google Fonts) có thể là 0 nên không cộng vào tổng JS/CSS bên dưới. Giá trị là **một lần tải lạnh**, không phải p75 thực địa.

| Route | TTFB (ms) D/M | DCL (ms) D/M | Load (ms) D/M | LCP (ms) D/M | CLS D/M | HTML (KB) | CSS truyền (B) D/M | JS truyền (B) D/M | Islands | DOM | Overflow ngang D/M |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 914 / 326 | 2.304 / 659 | 2.383 / 1.229 | 2.400 / 808 | 0 / 0 | 28 | 23.591 / 23.590 | 96.738 / 96.738 | 6 | 632 / 633 | 0 / 0 |
| `/gallery` | 733 / 264 | 1.073 / 526 | 1.283 / 530 | 1.444 / 596 | 0 / 0 | 17 | 23.590 / 23.591 | 159.349 / 159.414 | 7 | 331 / 331 | 0 / 0 |
| `/artists` | 403 / 245 | 662 / 524 | 663 / 612 | 2.068 / 660 | 0 / 0 | 16 | 23.546 / 23.591 | 85.557 / 85.593 | 6 | 306 / 306 | 0 / 0 |
| `/ai` | 229 / 193 | 633 / 531 | 634 / 531 | 660 / 516 | 0 / 0 | 21 | 29.813 / 29.813 | 85.557 / 85.561 | 6 | 599 / 599 | 0 / 0 (3 / 1 phần tử con tràn nội bộ) |
| `/about` | 184 / 179 | 862 / 473 | 870 / 473 | 900 / 472 | 0 / 0 | 21 | 31.518 / 31.518 | 85.561 / 85.557 | 6 | 719 / 719 | 0 / 0 (4 / 4 phần tử con tràn nội bộ) |
| `/submit` | 184 / 181 | 464 / 409 | 467 / 409 | 444 / 372 | 0,0001 / 0 | 15 | 23.591 / 23.591 | 91.213 / 91.256 | 7 | 276 / 276 | 0 / 0 |
| `/articles/hyperspacememoryexe-…-vaporwave` | 521 / 410 | 878 / 734 | 891 / 747 | 912 / 768 | **0,1374** / 0 | 22 | 23.591 / 23.591 | 90.263 / 90.263 | 9 | 450 / 450 | 0 / **6 px** (`396`/`390`) |

**Các phát hiện runtime bổ sung:**

- **Payload ảnh bài viết:** tổng ảnh tải về **6.373.694 B**; tài nguyên lớn nhất là `jpdo4o92hl2udya2fqhv.png` — **6.159 KB** (PNG gốc 2816×1536). Nguyên nhân trực tiếp: `src/pages/articles/[slug].astro:406-410` dùng URL Cloudinary gốc, không có `f_auto,q_auto,w_*`.
- **CLS bài viết:** lần đo đầu 0,1374 (một layout shift tại 784 ms); 5 lần lặp lại sau đó đều 0. Kết luận an toàn: CLS chưa ổn định qua ngưỡng 0,1, và ảnh bìa đang thiếu `width`/`height`/`aspect-ratio` (natural 2816×1536) nên vẫn là rủi ro thật.
- **Tương tác (Event Timing, mobile/desktop):** bấm "Tìm Kiếm" trên trang chủ 72 ms; bấm "Menu" ở 390 px 40 ms; bấm "LƯU BÀI" trên bài viết 112 ms. Long task lớn nhất: trang chủ 281 ms, `/ai` 204 ms, `/about` 194 ms, bài viết 194 ms.
- **Ctrl+K trên live:** sau khi bấm, có **2** phần tử `[role="dialog"][aria-label="Tìm kiếm toàn hệ thống"]`; không có dialog "Bảng lệnh hệ thống".
- **Dialog kép trên live:** sau khi bấm "LƯU BÀI", `document.body.innerText` chứa hai lần `MEOW_ALERT.EXE` và chuỗi `\u2715` nguyên văn.
- **Font trên live:** `document.fonts` có 3 họ (JetBrains Mono, Press Start 2P, VT323); đã nạp JetBrains Mono và VT323, Press Start 2P chưa nạp. `--font-body` có giá trị; `--font-retro` và `--font-display` rỗng.
- **Tràn ngang:** trang bài viết ở 390 px có `documentElement.scrollWidth = 396` > `clientWidth = 390`; các phần tử con tràn gồm wrapper `min-h-screen`, `main`, `.win95-container`. `/about` và `/ai` không làm root tràn nhưng có 3–4 phần tử con `scrollWidth > clientWidth` (hero `1754` so với `1371` ở desktop; `477` so với `373` ở mobile) — tiêu đề bị cắt.
- **Hydration live:** khách có 6 island trên `/`, `/artists`, `/about`; 7 trên `/gallery`, `/submit`; 9 trên bài viết. `Client:load` tĩnh 4, `idle` 5, `visible` 14 trong mã; gate hiện báo 0/1/14 (xem 1.1.4 và 1.5).
- **Ghi chú giới hạn:** INP thực địa (p75, nhiều người dùng) chưa có vì chưa bật thu thập dữ liệu RUM; các số tương tác ở trên chỉ là mẫu cục bộ. LCP/CLS là lab, không thay thế p75 thực địa.

---

### 1.3 Phê bình thị giác (đã xem ảnh ngày 27/12/2026)

**Ảnh đã xem:** 9 ảnh chụp cũ (`lyc-home-0..3.png`, `lyc-gallery.png`, `lyc-article.png`, `lyc-ai.png`, `lyc-mobile-home.png`, `lyc-mobile-home-2.png`) và 10 ảnh chụp mới bằng Chromium ở 1440×900 và 390×844 (`v6-home-d/m.png`, `v6-gallery-d/m.png`, `v6-ai-d/m.png`, `v6-about-d/m.png`, `v6-article-d/m.png`). Ảnh `lyc-gallery.png` cũ gần như đen hoàn toàn (chụp lỗi thời điểm), nên kết luận về gallery dựa trên ảnh mới.

**Những gì nên khuếch đại:**
- **Gallery desktop:** lưới card Win95 rõ, ảnh là trung tâm, thanh trạng thái và bộ lọc dễ hiểu; bản mobile vẫn đúng thứ tự ảnh sau bộ lọc.
- **Bản sắc tức thì:** mặt trời lặn + lưới phối cảnh + mèo đen ở hero, khung Win95 xám, footer hoàng hôn CSS và logo đều nhận ra ngay là LovelyYellowCat.
- **Dossier `/about` và `/ai`:** cấu trúc heading lớn, terminal BIOS và các khối thông tin có nhịp tốt; `/ai` bản mobile đọc được phần dẫn và CTA.
- **Gallery detail / bài viết:** dùng "cửa sổ" cho nội dung là đúng chất; chỉ cần kiểm soát kích thước và thứ tự trước-sau.

**Những gì đang cạnh tranh sự chú ý hoặc khó đọc:**
- **Trang chủ quá nhiều lớp nổi cùng lúc:** marquee `LIVE.SYS`, banner `THÔNG BÁO`, header Win95, hero, hai game card, `SERVER_MONITOR.EXE`, `CAT_AI_GREETING.EXE` và `AUDIO_DECK.EXE` cùng `PRIVACY_CONSENT.EXE`. Trên 1440×900, cửa sổ consent che phần dưới bên trái, còn audio deck che game card/footer; trên mobile, consent chiếm gần nửa màn hình đầu.
- **Hero mobile:** chữ "VAPOR JOURNAL" nhỏ, nhấp nháy và khó đọc; nút `VHS: OFF` đè lên dòng khẩu hiệu ở góc phải. Nguyên nhân một phần do `--font-display` và `--text-hero` không tồn tại.
- **Typography thiếu phân cấp:** do `font-retro`/`font-display` vô hiệu, gần như toàn bộ chữ dùng JetBrains Mono; tiêu đề trang `/gallery` và `/artists` trông như nhãn nhỏ thay vì masthead. Tiêu đề `/about` tràn sang cửa sổ terminal ở desktop và bị cắt bên phải ở mobile (`LOVELY YELLOWCAT` dài hơn khung).
- **Header desktop dư chọn lựa:** logo "YELLOW CAT" + nút "Start" cùng trỏ `/`, rồi 4 mục nữa; không có nút tìm kiếm thực sự đúng nghĩa vì có hai bản SearchModal; chuông thông báo cũng có hai bản. Mobile chỉ có logo, "Start" và "Menu"; người dùng mới phải mở menu mới thấy các mục chính.
- **Bài viết mobile:** thanh WordPad (font, cỡ, B/I/U/S, căn lề, line-height, màu, zoom, reset) chiếm gần hết viewport trước khi tới ảnh; 6 nút hành động ở đầu bài (Quay lại, Lưu bài, Copy, FB, X Post, In Bài) wrap thành 3 hàng lệch. Đây là lỗi thứ tự ưu tiên, không chỉ là thiếu chỗ.
- **Gallery mobile:** `SYSTEM_STATUS.LOG` chiếm ~250 px, các bộ lọc xếp dọc từng hàng; tác phẩm đầu tiên phải cuộn quá nửa màn hình mới thấy.
- **Footer/chrome:** footer chứa nhiều dòng liên kết và chữ 10 px; audio deck nổi đè lên nội dung. Trên màn nhỏ, nhiều nút 10–20 px không đạt đích chạm.
- **Consent banner:** hộp thoại hợp pháp đúng nội dung nhưng quá lớn và che nội dung chính ở lần đầu; cần nhỏ hơn, không che CTA/hero, vẫn đủ 3 lựa chọn rõ ràng.

**Phê bình 3 sketch (đã xem `sketch-A/B/C-d/m.png`):**

| Sketch | Điểm mạnh | Điểm yếu | Vai trò đề xuất |
|---|---|---|---|
| **A — CATALOG.96** | Hierarchy biên tập tốt nhất; masthead rõ; đọc/quét/SEO/mobile đều thuận; ít chrome | Nền giấy sáng mâu thuẫn nguyên tắc nền tối mặc định của Design Bible; ít "chơi" hơn | **Mặt nội dung**, chuyển sang bảng màu tối "Night Edition": nền cosmic, khung Win95 xám, giấy trắng chỉ trong khung đọc |
| **B — OASIS DESKTOP** | Đậm bản sắc, vỏ desktop/cửa sổ/taskbar/thông báo rất rõ | Lấy diện tích nội dung; không đứng vững ở 390 px; người mới phải "chơi game" mới đọc được | **Lớp vỏ thu gọn**: thanh trên cùng + system menu; taskbar/full desktop chỉ trong admin hoặc chế độ tùy chọn sau này |
| **C — NEON TERMINAL** | Quét cực nhanh, hợp với phím tắt, command palette, dữ liệu dày | Quá dày cho người mới và đọc bài dài; dễ quá tải ở mobile | **Chế độ DENSE tùy chọn** (desktop), làm sau Phase 7; không phải mặc định |

**Kết luận thiết kế:** chọn **A (nội dung) + B (vỏ thu gọn)**, chuyển A sang nền tối; C để dành làm `data-density="dense"` sau khi v6 ổn định. Lý do không chọn một hướng đơn lẻ: B làm mặc định cho mọi trang sẽ lấy diện tích nội dung và thất bại ở 390 px; A bản giấy sáng mâu thuẫn Design Bible; C quá dày cho mặc định.

---

### 1.4 Lịch sử và ý định

| Phiên bản | Mốc | Đã ship / hoãn | Ngân sách / ghi chú |
|---|---|---|---|
| v1 | Đặc tả gốc | Tạp chí Vaporwave + phòng tranh cộng đồng | Nền tảng ý tưởng |
| v2 | 15/08/2026 | Bổ sung trải nghiệm vaporwave | — |
| v3 RETRO-OS | 22/08/2026 | Hệ điều hành retro | — |
| v4 OVERDRIVE | Chỉ kế hoạch | Không triển khai | — |
| v5 ULTIMATE OVERENGINEER | Ra mắt 31/08/2026 | Token pipeline, kernel, WM/95, dialog service, preference store, Gallery OS, telemetry, Admin Control Panel | CSS tăng 185.000 → 195.000 B; test 226 → sau này 344 |
| v5.5–v5.12 | Sau 31/08/2026 | Announcement FX, footer, ARCADE, tối ưu trang chủ, game mobile, tuân thủ pháp lý 2026, `/ai` landing thay popup đăng nhập | CSS 195.000 → 226.000 B sau các lần nới có ghi lý do; JS 660.000 → 680.000 B; test files 36 → 37 |

**Ràng buộc cứng (giữ nguyên):**
- Ngân sách $0; không thêm thư viện runtime ngoài nếu không có quyết định riêng.
- Không hex trực tiếp mới trong markup/component; không `alert()`/`confirm()` native; không dùng font sans hiện đại hay bộ icon hiện đại.
- Nội dung phải đọc được khi tắt JavaScript.
- Tôn trọng `prefers-reduced-motion`; đích chạm tối thiểu theo WCAG 2.2 (24×24 px), ưu tiên 44×44 px cho hành động chính trên mobile.
- Nền tối là mặc định.
- Mọi lần nới ngân sách phải là quyết định riêng, có lý do và thời hạn.
- Ghi file luôn dùng UTF-8 (`newline="\n"`), không lặp lại sự cố `BaseLayout.astro` từng bị ghi 0 byte.

**Tác giả đã chủ động gỡ (không đưa lại nếu không có lý do mới):** Sliced Sun, các dải nội dung trùng lặp trên trang chủ, hotline giả "1-800-VAPORWAVE", font Orbitron/Outfit, popup chặn đăng nhập ở `/ai`.

**Việc v5 tuyên bố nhưng chưa có trong mã hiện tại (khảo sát xác nhận):**
- Self-host font (waiver W-5 vẫn mở; hiện còn gọi Google Fonts CDN).
- Global toast/live region và service thông báo thống nhất (mới có `ReactionBar` live region, `GameDock` live region; `UserManagementActions` tự dựng toast inline).
- `ArticleChrome`, `ArticleToc`, reading mode, stylesheet in hoàn chỉnh (hiện chỉ có progress bar inline + `@media print` cơ bản trong `global.css:1108`).
- `DataGrid` dùng chung cho admin (hiện `adminTable.ts` chỉ là helper thuần; các trang vẫn tự viết bảng).
- View Transitions / `ClientRouter`.
- Bộ kiểm accessibility (axe, forced-colors, ma trận trình duyệt).
- Cờ canary `ui_v5` và mục tiêu đưa hex về 0.

**Năm quyết định còn mở của v5 và cách v6 xử lý:**

| Quyết định v5 | Đề xuất v6 | Lý do |
|---|---|---|
| Thư viện dev cho lint/test/Playwright | Giữ ESLint + Vitest; **không thêm runtime dependency**; không bắt buộc Playwright — dùng script probe CDP 0 phụ thuộc khi cần, hoặc thêm Playwright dev-only sau nếu chủ dự án muốn | Repo đã có 344 test; Playwright không nằm trong `package.json`; script probe bằng Chrome có sẵn đã cho ra đủ số đo |
| Tự chủ font | **Self-host** JetBrains Mono (400/500/700) + VT323 (400), đủ subset latin/latin-ext/vietnamese; bỏ Press Start 2P (không có tiếng Việt và hiện không được nạp) và bỏ Google Fonts CDN | Loại bỏ request bên thứ ba trước consent, giảm phụ thuộc mạng, làm `--font-display` hoạt động thật |
| Cửa sổ WM cho trang công khai hay chỉ admin | **Chỉ admin và cửa sổ tiện ích**; trang công khai dùng khung tĩnh `RetroWindow` + CSS, không kéo/thả cửa sổ | WM hiện mở cửa sổ rỗng, tốn 6 KB JS và 1 idle island trên mọi trang; mobile không phù hợp ẩn dụ desktop |
| Thay video hero trên điện thoại | **Bỏ video trên < 768 px**; dùng poster tĩnh/CSS, không tải 6,12 MB `public/videos/hero-bg.mp4`; desktop chỉ phát video khi người dùng bấm VHS | Giảm payload và tránh LCP rơi vào `<video>` |
| Chặn telemetry nào | Giữ **duy nhất** telemetry first-party `/api/ui-telemetry`, opt-in, sampling 10%, không PII; không gọi bên thứ ba (Google Fonts, analytics) trước consent; reCAPTCHA chỉ ở `/submit` sau consent | Tuân thủ Luật 91/2025 và giảm request ngoài |

**Sự cố lịch sử cần nhớ:** hydration mismatch do `toLocaleDateString("vi-VN")`; lỗi thiếu import chỉ lộ trên production SSR; gói JSX trong `.astro` bằng regex làm vỡ template; `BaseLayout.astro` từng bị ghi 0 byte vì lỗi encoding; `GalleryGrid` từng thiếu import `processGalleryItems` do patch chia đôi cell.

**Bảo mật:** `wrangler.jsonc` đang được git theo dõi và khai báo biến `CLOUDINARY_API_KEY` (có vẻ là khóa thật) cùng `PUBLIC_RECAPTCHA_SITEKEY` (khóa công khai theo thiết kế). `.env` và `.dev.vars` không được git theo dõi nhưng chứa các biến bí mật (`CLOUDINARY_API_SECRET`, `GEMINI_API_KEY`, `GMAIL_CLIENT_SECRET`, `RECAPTCHA_SECRET_KEY`). Tài liệu này **không chép giá trị nào**. Nếu `CLOUDINARY_API_KEY` là khóa thật: tạo khóa mới, đưa vào secret Cloudflare (`wrangler secret put`), xóa khỏi file và lịch sử git nếu cần — coi như khóa đã công khai.

---

### 1.5 Nợ đo được

| Chỉ số | Hiện tại (27/12/2026) | Giới hạn / mục tiêu v6 | Nguồn |
|---|---:|---:|---|
| JS tổng trong `build/client/_astro` | **675.189 B** | Trần **680.000 B**; phấn đấu ≤ 650.000 B sau Phase 2 | `npm run build` + `npm run budget:ui` |
| JS chunk lớn nhất | **208.309 B** (`supabaseBrowser.*.js`) | Trần **210.000 B** | `npm run build` + `npm run budget:ui` |
| CSS tổng | **220.296 B** | Trần hiện tại **226.000 B**; đề xuất D7 tạm 250.000 B có thời hạn, mục tiêu ratchet lại 226.000 B | `npm run build` + `npm run budget:ui` |
| Số file bundle | **43** (38 JS + 5 CSS) | `artifacts/ui-budgets.json` ghi 40 nhưng gate **không đọc** khóa này | `build/client/_astro` + đọc `check-budgets.mjs` |
| Hydration thực tế | **4 load / 5 idle / 14 visible** | V6: **0 load / 1 idle / ≤ 16 visible** (toàn bộ `src/`, không chỉ `src/pages`) | quét `src/` + live |
| Hydration gate hiện báo | 0 load / 1 idle / 14 visible | Phải sửa thành quét toàn `src/` trước khi ratchet | `scripts/check-budgets.mjs:23-25` |
| Test | **37 file / 344 test** (pass) | ≥ 37 file; v6 bổ sung ≥ 10 file test mới; `tests_min` 226 đang ghi nhưng không được kiểm | `npm test` |
| Hex trong markup (policy) | **139** | Ratchet 142; v6 giảm dần, mục tiêu 0 trong file đã migrate | `npm run policy:ui` |
| Hex trong `<style>` `.astro` | **51** | 0 (đưa vào gate mới) | quét script |
| Hex toàn `src/` (ui-audit) | **708** | Giảm theo từng phase; baseline mới sau Phase 0 | `scripts/ui-audit.mjs` |
| Tailwind arbitrary `[...]` | **1.924** | ≤ 1.200 (giảm ≥ 37%); 0 mới trong file đã migrate | `scripts/ui-audit.mjs` |
| `style=` inline | **394** | ≤ 200 trong file đã migrate | `scripts/ui-audit.mjs` |
| `<img>` / có `srcset` | **49 / 0** | 100% ảnh nội dung dùng `RetroImage`/srcset; ảnh Cloudinary không còn URL gốc | `scripts/ui-audit.mjs` + quét `src/` |
| Biến CSS chưa định nghĩa | **11 tên** (7 tên gây lỗi thật, gồm `--font-retro`, `--font-display`, `--text-hero`) | **0** (trừ allowlist có lý do) | script `check-design-system` mới |
| Contrast `text-muted` trên panel | **2,60:1** (`#604880` trên `#120024`), 2,66:1 trên `#0b001a` | ≥ 4,5:1 | tính từ `primitives.json` |
| Font bên thứ ba | 1 stylesheet Google Fonts + 3 họ khai báo, gọi trên mọi trang | 0 request tới `fonts.googleapis.com`/`fonts.gstatic.com` | `AppShell.astro:29-30`, `fonts.ts:6-7` |
| TTFB trang chủ (lab, lần đo) | **914 ms** desktop / 326 ms mobile | ≤ 800 ms (mục tiêu ≤ 500 ms), bỏ truy vấn Supabase khỏi đường render đầu | live probe |
| LCP (lab) | Cao nhất đo được 2.400 ms (`/` desktop, phần tử `VIDEO`) | ≤ 2.500 ms (chuẩn Core Web Vitals); mục tiêu ≤ 2.000 ms | live probe |
| INP / long task | Tương tác mẫu 40–112 ms; long task tối đa 281 ms | INP ≤ 200 ms; long task chính ≤ 200 ms | Event Timing + PerformanceObserver |
| CLS | 0 ở hầu hết trang; bài viết một lần **0,1374**, 5 lần sau 0 | ≤ 0,1 ổn định | live probe |
| Tràn ngang 390 px | Bài viết 6 px; `/about`, `/ai` có 1–4 phần tử con tràn | 0 | live probe |
| Payload ảnh bài viết | **6.373.694 B** (một PNG 6.159 KB) | Ảnh bìa ≤ 150 KB ở 1200w (AVIF/WebP), tổng ảnh bài viết ≤ 500 KB | live probe + Cloudinary |
| Đích chạm nhỏ | Nhiều nút 16–32 px (`win95-titlebar-btn` 16 px, thu gọn cassette 16 px, đóng consent 20 px, thanh tiêu đề admin 16×14...) | Không nút chức năng nào < 24×24 px (WCAG 2.5.8 AA); hành động chính mobile ≥ 44×44 px | quét class `min-height`/`style` |
| `data-fx` được CSS/JS dùng thật | 0 selector CSS; 2 component canvas không đọc `data-fx` | Mọi FX chịu `data-fx`; `off` không animation | quét `src/` |
| Security | `wrangler.jsonc` có `CLOUDINARY_API_KEY`; `.env`/`.dev.vars` có bí mật | Xoay khóa, chuyển sang Cloudflare secret (D9) | đọc cấu hình (không chép giá trị) |

---

## 2. Tầm nhìn

### 2.1 Luận điểm thiết kế và nguyên tắc

**Luận điểm:** LovelyYellowCat là một **tạp chí nghệ thuật Vaporwave sống trong một tiệm máy tính năm 1995**, không phải một bản mô phỏng desktop để người đọc phải thao tác. V6 giữ cảm giác "máy tính cũ đang sáng đèn" nhưng để nội dung nghệ thuật và bài viết dẫn đường; lớp hệ điều hành là một thanh điều hướng yên tĩnh, một hộp thoại khi cần, và một chế độ CRT chỉ bật khi người dùng muốn.

**Tám nguyên tắc:**
1. **Nội dung trước, chrome sau.** Ở mỗi viewport 390 px, nội dung chính phải xuất hiện trong vòng cuộn đầu tiên; không có thanh công cụ/biểu ngữ nào chiếm quá 1/3 chiều cao trước nội dung.
2. **Một bản của mỗi thứ.** Một shell, một header, một system palette (tìm kiếm + lệnh), một dialog host, một toast host, một preference store, một hệ WM (chỉ admin), một bộ font nội bộ.
3. **Nền tối là mặc định.** Giấy trắng chỉ tồn tại trong khung đọc bài / cửa sổ tài liệu; không quay lại nền giấy sáng toàn trang.
4. **Tiếng Việt đọc được.** VT323 cho tiêu đề ngắn (có subset tiếng Việt), JetBrains Mono cho UI/metadata, Tahoma/Verdana hệ thống cho thân bài dài; không dùng font pixel cho đoạn văn.
5. **Mobile là thiết bị cầm tay, không phải desktop thu nhỏ.** Thanh tab dưới + sheet toàn màn hình; không kéo thả cửa sổ, không thanh trạng thái giả desktop.
6. **Retro có phanh.** Mọi hiệu ứng đi qua `data-fx` và `prefers-reduced-motion`; mặc định catalog không auto chạy video/CRT nặng; ACCESS tắt sạch.
7. **Không thêm phụ thuộc ngoài.** Giữ Astro 7 + React 19 + Tailwind 4; font và ảnh OG tự chủ; ngân sách $0.
8. **Đo được mới được coi là xong.** Mỗi thay đổi lớn có số trước/sau, lệnh tái lập, test và gate.

### 2.2 Các hướng thiết kế và khuyến nghị

- **A — CATALOG.96:** `docs/redesign-v6/sketches/001-catalog96-editorial/index.html`
- **B — OASIS DESKTOP:** `docs/redesign-v6/sketches/002-oasis-desktop-shell/index.html`
- **C — NEON TERMINAL:** `docs/redesign-v6/sketches/003-neon-terminal/index.html`
- Bảng so sánh đầy đủ: `docs/redesign-v6/sketches/README.md`.

**Khuyến nghị:** `A` cho mặt nội dung (đổi sang bảng màu tối "Night Edition"), `B` cho lớp vỏ thu gọn, `C` chỉ là chế độ DENSE tùy chọn sau Phase 7. Đây cũng là hướng mục 6.1 của bản bàn giao, nhưng được chốt trong kế hoạch này kèm điều kiện ngân sách và thứ tự thực hiện.

### 2.3 Kiến trúc thông tin — route, shell, "ứng dụng"

**Sơ đồ shell đích:**

```text
AppShell (head: preload font nội bộ, CRT overlay chỉ ở mode CRT/FX cao, skip link)
└── ShellRuntime (MỘT client:idle island)
    ├── SystemPalette (tìm kiếm + lệnh, một Ctrl+K duy nhất)
    ├── DialogHost (một instance duy nhất)
    ├── ToastHost + live region (thông báo mutation/realtime/lỗi)
    ├── NotificationCenter (chỉ khi đăng nhập)
    └── WMHost (chỉ admin / cửa sổ tiện ích)
BaseLayout
├── SiteHeader (SSR thuần: logo, 5 mục chính, nút Search, tài khoản, đồng hồ nhỏ)
├── NotificationStrip (server:defer hoặc fetch sau, tối đa một dải)
├── <main id="main-content">
├── SiteFooter (gọn, không audio deck nổi)
├── ConsentSheet (một lần, không che CTA)
└── MobileTabBar (chỉ < 768 px: Trang chủ / Triển lãm / Tạp chí / AI / Thêm)
AdminLayout
└── AppShell (wm=true) + AdminSidebar + AdminTopbar + DataGrid
```

**"Ứng dụng" theo nghĩa người dùng (không phải cửa sổ kéo thả):**

| Ứng dụng | Route chính | Mô tả ngắn |
|---|---|---|
| Tạp chí | `/`, `/articles`, `/articles/:slug` | Trang bìa số, mục lục bài viết, trình đọc |
| Triển lãm | `/gallery`, `/gallery/:id`, `/favorites` | Lưới tác phẩm, chi tiết, lightbox |
| Mèo Vàng AI | `/ai`, `/ai-security`, `/ai-disclosure` | Giới thiệu tĩnh khi chưa đăng nhập; chat E2EE khi đủ điều kiện |
| Gửi tranh | `/submit` | Wizard gửi tác phẩm |
| Cộng đồng | `/artists`, `/profile/:id`, `/profile/edit`, `/bookmarks` | Nghệ sĩ, hồ sơ, bài đã lưu |
| Hệ thống | `/about`, `/login`, `/report`, `/privacy`, `/terms` | Dossier, đăng nhập, báo cáo, pháp lý |
| Admin | `/admin/**` | 12 trang quản trị, dùng DataGrid + WM tùy chọn |

**Bổ sung IA bắt buộc:** thêm `src/pages/articles/index.astro` (hiện `/articles` không tồn tại nhưng `defaultCommands.ts:15` trỏ tới), và giữ `src/pages/dev/kernel.astro` ngoài điều hướng công khai.

---

## 3. Kiến trúc đích

### 3.1 Design tokens

- **Định dạng:** chuyển `src/ui/tokens/primitives.json` và `semantic.json` sang DTCG 2025.10 (`$type`, `$value`, `$description`), nhóm token rõ ràng: `color`, `space`, `size` (gồm touch target), `radius`, `border`, `shadow`, `typography`, `motion`, `zIndex`. Nguồn tham chiếu: <https://www.designtokens.org/tr/2025.10/format/>.
- **Giữ tên miền token cũ** (`--color-vapor-pink`, `--font-body`, `--z-index-*`) làm output tương thích trong 1 phase để không vỡ component cũ; thêm mapping mới cho typography/role.
- **Bổ sung token thiếu/bị hỏng:** `--font-display`, `--font-ui`, `--font-reading`, `--font-chrome`, `--text-hero`, `--color-state-error`, `--color-state-success`, `--z-toast`, `--z-modal`, `--z-command`, `--focus-ring`.
- **Giá trị màu:** giữ bảng neon chủ đạo (`#ff71ce`, `#01cdfe`, `#b967ff`, `#05ffa1`, `#fffb96`, `#ff9a3c`, `#0b001a`, `#120024`, `#240050`, `#c0c0c0`, `#000080`); nâng `textMuted` từ `#604880` lên vùng ≥ 4,5:1 (đề xuất `#9480b5`: 5,72:1 trên `#120024`, 5,05:1 trên `#240050`). Dọn alias trùng (`errorRed`/`stateErrorSoft`, `terminalGreen`/`vaporGreen`, `tintOlive`/`oliveAlias`, các màu Google/coffee không dùng).
- **Semantic roles:** giữ 18 role hiện có, thêm `focus-ring`, `overlay-backdrop`, `border-strong`, `border-subtle`, `status-info`; đảm bảo **mọi role được dùng thật** trong component/CSS (không chỉ tồn tại trong `tokens.gen.css`).
- **Kiểm contrast tự động:** mở rộng `scripts/build-tokens.mjs` kiểm tất cả cặp text–surface theo role (không chỉ 4 cặp), tối thiểu 4,5:1 cho chữ thường, 3:1 cho UI/border, 7:1 cho chữ trên nền Win95 sáng.
- **Thứ tự lớp CSS:** khai báo đầu `global.css`:
  ```css
  @layer reset, tokens, base, primitives, components, utilities, overrides, fx;
  ```
  Tách `global.css` thành các module được import (bundled thành 1 file): `base.css`, `components.css`, `editorial.css`, `shell.css`, `accessibility.css`, `fx.css`; giữ `tokens.gen.css` là output sinh tự động.
- **Font:** `@font-face` nội bộ trong `src/styles/fonts.css`, file woff2 ở `public/fonts/`; preload 2 file chính; loại bỏ toàn bộ `<link>` Google Fonts ở `AppShell.astro:29-30`, `404.astro:14-16`, `banned.astro:15-17`, `unauthorized.astro:15-17`.
- **Modes:** giữ 3 mode màu/FX `catalog | crt | access`; thêm `data-density="compact | cozy | dense"` cho chế độ DENSE, không nhồi DENSE vào mode accessibility.

### 3.2 Hệ component (kernel)

- **Giữ và hoàn thiện:** `RetroButton`, `RetroInput`, `RetroTable`, `RetroEmptyState`, `RetroWindow` (khung tĩnh), `RetroImage` (Astro + React), `ErrorBoundary`, `DialogHost`, `ToastHost` mới.
- **Sửa `RetroButton`:** `--touch-sm` 22 → 24 px, `md` 32 px, `lg` 44 px; thêm `aria-busy` đã có; sửa các ký tự escape `\u25A1`/`\u2715` trong `RetroWindow.tsx:82,89` và `DialogHost.tsx:70` thành ký tự hiển thị đúng.
- **Sửa `RetroImage`:** transform cả `src` lẫn `srcset` (không chỉ `srcset`), bắt buộc `alt`, `width`/`height` hoặc `aspect-ratio`; `loading="lazy"` mặc định, `fetchpriority="high"` cho ảnh LCP; fallback không làm vỡ layout.
- **Kernel dùng cho mọi thứ mới:** cấm thêm `win95-container`/`win95-btn`/`win95-header` viết tay trong file mới; các file cũ chuyển dần theo phase. Cuối Phase 5, các màn shell/nội dung chính phải dùng kernel.
- **Xóa/ngừng dùng:** `src/components/Win95Window.tsx` (0 import), `src/ui/shell/WindowFrame.tsx` (0 import), `src/components/SearchModal.tsx` sau khi gộp vào SystemPalette, bản `NotificationBell` rời (chuyển vào ShellRuntime).
- **Một hệ WM:** giữ `src/ui/wm95/*` cho admin/cửa sổ tiện ích; xóa các comment/khái niệm trùng trong `src/ui/shell/WindowFrame.tsx`. `Taskbar` chỉ render khi có cửa sổ, nút Start phải có hành động hoặc bị bỏ.

### 3.3 Shell

- **`AppShell.astro`:** chỉ nhận `crt`, `role`, `user`, `wm?: boolean`, `title?`; mount **một** `ShellRuntime` (`client:idle`) thay cho 3–5 island rời. Không mount `WMHost` ở public; `AdminLayout` truyền `wm={true}`.
- **`ShellRuntime.tsx`:** gồm `SystemPalette`, `DialogHost`, `ToastHost`, `NotificationCenter`, `WMHost` (điều kiện). Lắng nghe click qua `data-shell-action="search|palette|notifications"` do các nút SSR phát ra; không cần hai bản SearchModal theo breakpoint.
- **System palette:** một phím `Ctrl/Cmd+K` duy nhất; gõ để tìm bài viết/tranh/nghệ sĩ qua `/api/search` (giữ endpoint hiện có), đồng thời lọc lệnh điều hướng; hỗ trợ `↑/↓/Enter/Esc`, `role="dialog"`, focus trap. Các lệnh phải trỏ route thật: thêm `/articles` hoặc đổi lệnh sang `/#journal`.
- **Thông báo:** hợp nhất marquee + banner + popup thành tối đa **một** `NotificationStrip` ngay dưới header, ưu tiên `popup > banner > marquee`, có nút đóng, lưu session; không stack nhiều dải. Dữ liệu lấy bằng `server:defer` (Astro server island, adapter Cloudflare đã hỗ trợ) hoặc endpoint nhẹ + `client:idle`; không `await` Supabase trước HTML (`BaseLayout.astro:49-65`).
- **Consent:** giữ đủ 3 lựa chọn (Đồng ý tất cả / Tùy chỉnh / Chỉ thiết yếu) nhưng thành sheet gọn ở góc dưới, không che CTA/hero; trên mobile không chiếm quá ~35% chiều cao trước khi cuộn; vẫn là một phần tử không dùng `alert()`.
- **Audio:** `CassettePlayer` không còn `fixed bottom-4 right-4` đè nội dung; trở thành nút nhỏ trong footer/tray hoặc popover mở bằng click, mặc định thu gọn; chỉ khởi tạo AudioContext sau click; tôn trọng preference `sound`.
- **Preference:** một `preferenceStore` schema v2 (`uiMode`, `density`, `motion`, `sound`, `fontScale`, `reducedData`, `heroMode`); migrate `lyc_prefs_v1`, `vapor_crt_mode`, `hero-video-paused`; publish qua `BroadcastChannel`; nút CRT duy nhất gọi `setUiMode`; xóa script CRT riêng trong `BaseLayout.astro:385-416`.
- **Header desktop:** logo (về `/`), 5 mục chính `Triển lãm`, `Tạp chí`, `Mèo Vàng AI`, `Nghệ sĩ`, `Gửi tranh`; bên phải là `Tìm kiếm (Ctrl+K)`, chuông (SSR trigger), tài khoản/đăng nhập, đồng hồ nhỏ; mục `Hệ thống`/`Admin` trong menu tài khoản hoặc palette. Bỏ nút `Start` trùng logo.
- **Mobile:** header trên cùng gọn (logo + tìm kiếm + tài khoản), **thanh tab cố định dưới** 5 mục (`Trang chủ`, `Triển lãm`, `Tạp chí`, `AI`, `Thêm`) với `padding-bottom: env(safe-area-inset-bottom)`; `Thêm` mở sheet toàn màn hình (Gửi tranh, Nghệ sĩ, Hệ thống, Đăng nhập/Hồ sơ, Admin nếu đủ quyền). Không taskbar, không cửa sổ kéo thả.

### 3.4 Mặt nội dung

| Route | Thiết kế đích | Bỏ / giảm |
|---|---|---|
| `/` | Masthead biên tập rõ: tên tạp chí, số/kỳ, 1 câu dẫn, CTA chính "Mở triển lãm" + CTA phụ "Gửi tranh"; Spotlight lớn; tường tranh; danh sách bài journal; ARCADE gọn; status ở footer/system menu | Marquee + banner cùng lúc; audio nổi; hero video tự động; ServerStatus chiếm nửa đầu trang |
| `/articles` **(mới)** | Mục lục tất cả bài đã publish: ảnh, tiêu đề, trích đoạn, ngày, tag; link RSS; tìm kiếm/lọc tag đơn giản | Không có trang nào hiện tại |
| `/articles/:slug` | Trình đọc ưu tiên chữ: tiêu đề, tác giả, ngày, thời gian đọc, ảnh bìa tối ưu, TOC desktop/mobile disclosure, progress bar, chữ 68ch, nút lưu/chia sẻ/in gọn; thanh "Tùy chọn đọc" ẩn trên mobile | Thanh WordPad 9 nhóm nút hiện trước nội dung trên mobile; ảnh bìa PNG gốc; 6 nút hành động wrap lộn xộn |
| `/gallery` | Toolbar gọn 1–2 hàng, status log thu gọn/có thể mở, lưới 2 cột mobile / 4 cột desktop, card ảnh có tỉ lệ ổn định | Status log 250 px, filter xếp dọc |
| `/gallery/:id` | Ảnh lớn tối ưu, metadata, yêu thích, reaction, bình luận; ảnh qua `RetroImage` | URL ảnh gốc, thiếu width/height |
| `/ai` | `AiIntroLanding` tĩnh khi chưa đủ điều kiện (giữ), hero không tràn, CTA rõ; khi đủ điều kiện mới mount `AiChatStation` | Tràn hero, text nhỏ khó đọc, 18 hex trong `<style>` |
| `/about`, `/ai-security`, `/ai-disclosure`, pháp lý | Dùng chung `DossierLayout`/typography biên tập; sửa tràn hero; token hóa style; giữ nội dung pháp lý | 51 hex style rải rác, font CDN riêng ở 404/banned/unauthorized |
| `/artists`, `/profile/:id`, `/bookmarks`, `/favorites`, `/login`, `/submit`, `/report` | Cùng shell, cùng empty/loading/error state, form label rõ, nút ≥ 44 px trên mobile | Mỗi trang tự style một kiểu |
| `/admin/**` | Dùng `AdminLayout` + `ShellRuntime wm` + `RetroDataGrid`/form primitive; toast chung; thao tác phá hủy dùng dialog service | Bảng tự viết lặp ở 6+ trang; toast inline `UserManagementActions` |
| `404`, `/banned`, `/unauthorized` | Giữ hình thái full-page độc đáo nhưng dùng chung font nội bộ, token màu, focus ring | `<link>` Google Fonts riêng và CSS hex trùng |

### 3.5 Hình thái trên thiết bị di động

- **Breakpoint chính:** `< 768 px` là mobile; `768–1023 px` tablet 2 cột; `≥ 1024 px` desktop biên tập.
- **Chiều cao chuẩn để kiểm:** `390×844` (chính), `320×568` (tối thiểu), `768×1024`, `1440×900`.
- **Không có** thanh cuộn ngang ở bất kỳ route nào; không dùng `overflow-x: hidden` trên body để che lỗi — sửa phần tử gây tràn (`min-width: 0`, `overflow-wrap: anywhere`, `flex-wrap`).
- **Đích chạm:** mọi nút chức năng ≥ 24×24 px; nút chính, tab, menu, form control ≥ 44×44 px trên mobile.
- **Không phụ thuộc hover:** nút yêu thích/đóng/xóa hiện rõ trên thiết bị cảm ứng.
- **Trình đọc:** không có thanh công cụ WordPad trên mobile; thao tác đọc nằm trong nút "Tuỳ chọn" mở sheet.
- **Một lần cuộn đầu:** trang chủ, gallery, article, /ai phải thấy nội dung hoặc CTA chính trong viewport đầu.

### 3.6 Motion và ngân sách hiệu ứng

- `prefers-reduced-motion: reduce` luôn thắng, bất kể preference.
- `data-fx` được thực thi trong CSS và JS:
  - `off` (ACCESS, reduced-motion, Save-Data): không animation, không canvas loop, không video, CRT tắt.
  - `low`: không auto-play canvas/video; chỉ transition ngắn ≤ 150 ms.
  - `medium` (CATALOG mặc định): canvas hero được phép chạy (có pause khi offscreen/tab ẩn), CRT overlay **không** hiện mặc định; video chỉ khi người dùng bật.
  - `high` (CRT): cho phép scanline/glow/CRT overlay; vẫn tôn trọng reduced-motion.
- `VaporCanvasHero`, `PixelText`, `GameDock` phải đọc `data-fx` (hiện chỉ VaporCanvasHero đọc `prefers-reduced-motion`; GameDock/PixelText chưa kiểm reduced-motion).
- Không tự động phát `public/videos/hero-bg.mp4` (6,12 MB); chỉ gắn `<source>`/gọi `play()` sau click và chỉ ở `≥ 768 px`, `data-fx` medium/high; trên mobile dùng ảnh poster tĩnh/CSS.

### 3.7 Mục tiêu accessibility và gate

- **Chuẩn:** WCAG 2.2 AA trở lên; tham chiếu <https://www.w3.org/TR/WCAG22/>, đặc biệt 2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum 24×24 px).
- **Không dùng `outline: none`** nếu không có focus ring tương đương và fallback forced-colors; thêm test CSS/visual cho focus.
- **Thêm `@media (forced-colors: active)`** cho các control kernel, viền cửa sổ và focus ring; không dựa vào `box-shadow` đơn thuần để biểu thị trạng thái.
- **Modal/dialog:** một focus trap mỗi lúc, `aria-modal`, `aria-labelledby`, Esc, trả focus về phần tử mở; không mở hai dialog cùng lúc do duplicate host.
- **Live region:** toast/trạng thái đọc được bằng screen reader (`aria-live="polite"`, `role="status"`); lỗi form có `aria-describedby`.
- **Keyboard:** toàn bộ tìm kiếm, palette, menu mobile, lightbox, bảng admin, form gửi tranh, chat AI dùng được không cần chuột.
- **Gate:** thêm kiểm focus-visible, target size tối thiểu, contrast token, không có `outline: none` mới trong file đã migrate; chạy Lighthouse/axe thủ công trên 10 route chính trong Phase 7 và lưu kết quả vào `artifacts/`.

### 3.8 Ngân sách hiệu năng và gate

- **Core Web Vitals (ngưỡng chính thức p75):** LCP ≤ 2.500 ms, INP ≤ 200 ms, CLS ≤ 0,1. Nguồn: <https://web.dev/articles/vitals>, <https://web.dev/articles/defining-core-web-vitals-thresholds>.
- **Gate tĩnh:** JS ≤ 680.000 B; chunk lớn nhất ≤ 210.000 B; CSS ≤ 250.000 B tạm thời (D7) hoặc 226.000 B; `client:load` 0; `client:idle` ≤ 2; `client:visible` ≤ 16; bundle files được đếm đúng (43 ban đầu, ratchet xuống sau khi gộp); test files ≥ 44 sau v6.
- **TTFB:** bỏ truy vấn Supabase khỏi đường render đầu; mục tiêu ≤ 800 ms (tốt theo ngưỡng tham khảo PageSpeed Insights), phấn đấu ≤ 500 ms trong 3 lần đo lạnh liên tiếp trên máy này.
- **Ảnh:** ảnh Cloudinary luôn có `f_auto,q_auto,w_*`; ảnh bìa bài viết ≤ 150 KB ở 1200w; không tải video 6,12 MB trên mobile.
- **JS theo route:** trang công khai cơ bản ≤ 1 shell island; trang bài viết ≤ 1 shell + 3 visible; gallery ≤ 1 shell + 1 visible.
- **Font:** 0 request tới Google Fonts; chỉ preload các file woff2 cần thiết; `font-display: swap`.
- **Gate phải là một phần của CI:** `npm run budget:ui`, `npm run policy:ui`, `npm run check:design` (mới), `npm run test`, `npm run build`.

---

## 4. Lộ trình

> Mỗi công việc bên dưới theo định dạng của skill `plan`: mục tiêu — file — bước — kiểm chứng — gate — commit. Các lệnh chạy từ `D:\lovelyyellowcat`. Trong mỗi phase, thứ tự làm tối thiểu là viết test/kiểm chứng trước, sửa code, chạy lại, rồi mới commit.

### Phase 0 — Chốt quyết định, làm mới baseline và sửa gate (không đổi giao diện)

**Mục tiêu:** chốt D1–D9; baseline khớp HEAD; gate đo đúng thứ nó tuyên bố; chưa thay đổi giao diện người dùng.

- **Task 0.1 — Ghi ADR hướng v6 và nhật ký quyết định**
  - **File:** tạo `docs/adr/ADR-0005-v6-catalog-oasis.md`.
  - **Bước:** chép bảng quyết định D1–D9 và lý do; ghi rõ hướng A+B, C để sau; ghi điều kiện ngân sách; liên kết sketch.
  - **Kiểm chứng:** mở file thấy đủ D1–D9; `git status --short` chỉ có ADR + tài liệu kế hoạch + file untracked sẵn có.
  - **Commit:** `docs(v6): chốt hướng CATALOG OASIS và quyết định nền`.

- **Task 0.2 — Làm mới `artifacts/ui-baseline.json`**
  - **File:** `artifacts/ui-baseline.json`.
  - **Bước:** chạy `npm run audit:ui` để ghi baseline mới (169 file, 32.979 LOC, hex 708, arbitrary 1.924, style 394, client:load 4, z-adhoc 10); kiểm diff rồi commit. Không sửa tay.
  - **Kiểm chứng:** `npm test -- tests/unit/ui-baseline.test.ts` pass; `git diff --stat artifacts/ui-baseline.json` cho thấy file được cập nhật.
  - **Commit:** `chore(ui): làm mới baseline ui-audit theo HEAD 3ded6aa`.

- **Task 0.3 — Sửa `check-budgets.mjs` để quét toàn bộ `src/` và kiểm `bundle_files`**
  - **File:** `scripts/check-budgets.mjs`, `artifacts/ui-budgets.json`, test mới `tests/unit/ui-gates.test.ts` (nếu tách helper thuần `scripts/lib/ui-gates.mjs`).
  - **Bước:**
    1. Tách hàm thuần `countHydrationDirectives(root)` duyệt `src/` (không chỉ `src/pages`), đếm cả `client:only`.
    2. Dùng hàm đó trong gate; in rõ `load/idle/visible` thực.
    3. Thêm kiểm `bundle_files`: đếm file `.js` + `.css` trong `build/client/_astro`; đặt `bundle_files: 43` (đúng hiện tại) thay vì 40; hoặc bỏ hẳn khóa nếu không muốn dùng — không được để một khóa chết.
    4. Xóa/ghi chú `tests_min` nếu không thực thi, hoặc thêm kiểm thực sự.
  - **Kiểm chứng:** `npm run build && npm run budget:ui` in `hydration client:load: 4 / 4`, `idle: 5 / 6`, `visible: 14 / 16`, `bundle_files` 43/43, kết thúc `BUDGET OK`. Trước khi sửa, gate in 0/4, 1/6.
  - **Test:** `tests/unit/ui-gates.test.ts` với thư mục fixture tạm chứa `.astro` ở cả `src/pages` và `src/layouts`, kỳ vọng đếm đủ.
  - **Commit:** `fix(gate): đếm hydration toàn src và kiểm bundle_files`.

- **Task 0.4 — Gia cố `check-ui-policy.mjs`**
  - **File:** `scripts/check-ui-policy.mjs`, `artifacts/ui-policy-count.json`.
  - **Bước:**
    1. Không chỉ đếm hex ngoài `<style>`; thêm bộ đếm riêng `style_hex` cho 51 hex trong khối `<style>` và lưu baseline mới (không đổi `count: 142` cũ cho đến khi migrate).
    2. Kiểm hạn `expires` trong `token-allowlist.json`; mục hết hạn phải FAIL.
    3. Thêm allowlist/token-value check rõ ràng; in breakdown theo file.
  - **Kiểm chứng:** `npm run policy:ui` in `check-ui-policy: 139 hex có sẵn (ratchet, giới hạn 142) — PASS` và `style_hex: 51 (baseline 51) — PASS`.
  - **Commit:** `fix(gate): policy đếm hex trong style block và kiểm hạn allowlist`.

- **Task 0.5 — Tạo `scripts/check-design-system.mjs` (gate mới)**
  - **File:** tạo `scripts/check-design-system.mjs`, thêm script `"check:design": "node scripts/check-design-system.mjs"` vào `package.json`, tạo `artifacts/ui-design.json` để lưu baseline (hex style, undefined vars, contrast pairs).
  - **Bước:**
    1. Quét toàn bộ `var(--x)` trong `src/**/*.{css,astro,tsx,ts}`, so với khai báo `--x:` trong `src/**/*.{css,astro,tsx}` và `tokens.gen.css`.
    2. Cho phép allowlist đúng 1 biến động `--glow-color` (được set bằng inline style trong token shadow).
    3. Fail nếu có biến chưa định nghĩa khác; fail nếu hex trong `<style>` tăng so với `ui-design.json`; fail nếu cặp contrast semantic chính dưới ngưỡng.
    4. Ban đầu ghi baseline 11 undefined vars dạng "nợ hiện có" để Phase 1 đưa về 0; gate phải in danh sách này.
  - **Kiểm chứng:** `npm run check:design` chạy được và in `11 biến chưa định nghĩa (nợ Phase 1)`, `style_hex 51/51`, `contrast textMuted 2.60 FAIL` (đúng dự kiến trước Phase 1).
  - **Commit:** `feat(gate): thêm kiểm design system và baseline nợ CSS`.

- **Task 0.6 — Ghi nhận hiện trạng gate** (đã chạy sẵn ngày 27/12/2026: 7 gate đều xanh; Phase 0 chỉ cần lưu log và lặp lại sau khi sửa gate)
  - **Bước:** chạy và lưu output các lệnh: `npm run typecheck`, `npm test`, `npm run lint`, `npm run stylelint`, `npm run build`, `npm run policy:ui`, `npm run budget:ui`; ghi vào log triển khai.
  - **Kiểm chứng:** tất cả exit 0; ghi số test (344) và số build (JS 675.189, CSS 220.296).

**Cổng ra Phase 0:** 7 gate CI cũ xanh; `check:design` chạy được và đã ghi baseline; `git status` chỉ có các file dự kiến; chưa thay đổi UI.

---

### Phase 1 — Token DTCG, font tự chủ, CSS layer và màu/contrast

**Mục tiêu:** nền tảng thiết kế thật sự hoạt động: token theo DTCG 2025.10, không còn biến CSS chưa định nghĩa, font nội bộ, thứ tự layer rõ ràng, contrast đạt.

- **Task 1.1 — Chuyển token nguồn sang DTCG 2025.10**
  - **File:** `src/ui/tokens/primitives.json`, `src/ui/tokens/semantic.json`, `scripts/build-tokens.mjs`, `src/styles/tokens.gen.css` (generated), `src/ui/tokens/tokens.gen.ts` (generated), `tests/unit/build-tokens.test.ts`.
  - **Bước:**
    1. Viết test trước: `build-tokens.test.ts` yêu cầu mỗi token có `$value`, `$type`; `primitives._meta.schema` chuyển thành `lyc.tokens.primitives/2`, `semantic._meta.schema` thành `lyc.tokens.semantic/2`; giữ main version cũ trong 1 commit nếu cần.
    2. Chuyển toàn bộ `{value, desc}` → `{$value, $description}`; thêm `$type` cho từng nhóm (`color`, `dimension`, `fontFamily`, `duration`, `cubicBezier`, `shadow`, `number`).
    3. Cập nhật `build-tokens.mjs` đọc `$value`; thêm token typography (`fontDisplay`, `fontUi`, `fontReading`, `fontChrome`), `--text-hero`, `--focus-ring`, `--color-state-error`, `--color-state-success`; giữ tên CSS cũ.
    4. Thêm role `focus-ring`, `overlay-backdrop`, `border-strong`, `border-subtle`, `status-info`.
    5. Chạy `npm run tokens` rồi `npm run tokens:check`.
  - **Kiểm chứng:** `npm run tokens:check` in `build-tokens: OK (>= 12 contrast pairs pass)`; `npm test -- tests/unit/build-tokens.test.ts` pass; `npm run typecheck` pass.

- **Task 1.2 — Tự chủ font (D3)**
  - **File:** tạo `public/fonts/*.woff2` (JetBrains Mono 400/500/700 và VT323 400, các subset latin/latin-ext/vietnamese; thêm `public/fonts/OFL.txt`), tạo `src/styles/fonts.css`, sửa `src/ui/shell/fonts.ts`, `src/ui/shell/AppShell.astro:29-32`, `src/pages/404.astro:14-16`, `src/pages/banned.astro:15-17`, `src/pages/unauthorized.astro:15-17`, `src/components/UserManagementActions.tsx` (font inline `VT323`), `src/components/PixelText.astro` (mặc định font).
  - **Bước:**
    1. Tải woff2 bằng user-agent Chrome hiện đại, lưu đúng tên; ghi nguồn và license OFL.
    2. Khai báo `@font-face` với `font-display: swap`, `unicode-range` (hoặc dùng file variable hỗ trợ tiếng Việt).
    3. Preload `jetbrains-mono-vietnamese-400` và `700` (hoặc file tương ứng) trong `AppShell.astro`; bỏ mọi `<link>` tới `fonts.googleapis.com`/`fonts.gstatic.com`.
    4. `fonts.ts` xuất hằng đường dẫn nội bộ; xóa `fmFontHref` hoặc thay bằng comment rõ.
    5. Cập nhật CSS dùng `var(--font-display)` và `var(--font-retro)` (đã định nghĩa trong token) hoặc tên token mới; thay `font-retro` cũ bằng class/token hợp lệ.
  - **Kiểm chứng:** `rg "fonts\.googleapis|fonts\.gstatic" src` không còn kết quả; live/probe `document.fonts` loaded gồm JetBrains Mono và VT323; `--font-display` khác rỗng; không có request mạng tới Google Fonts.

- **Task 1.3 — CSS layers và tách `global.css`**
  - **File:** `src/styles/global.css` (còn là entry import), tạo `src/styles/base.css`, `components.css`, `editorial.css`, `shell.css`, `accessibility.css`, `fx.css`.
  - **Bước:**
    1. Thêm `@layer reset, tokens, base, primitives, components, utilities, overrides, fx;` ở đầu `global.css`; `@import "./tokens.gen.css"; @import "tailwindcss";` sau khai báo layer (kiểm với Tailwind 4 build).
    2. Chuyển các khối reset/base/typography, component Win95, editorial/footer/hero, shell/overlay, accessibility/print, animation/CRT sang file tương ứng, bọc layer đúng.
    3. Không đổi selector/class cùng lúc với việc tách file — commit tách file riêng để dễ so sánh CSS output.
    4. Sửa `outline: none` ở `global.css:405,438,990` bằng `:focus-visible` ring token; thêm `@media (forced-colors: active)` cho input/button/window/focus.
  - **Kiểm chứng:** `npm run build` thành công; CSS tổng không tăng quá 5.000 B so với baseline 220.296 B (hoặc theo D7); `npm run stylelint` pass; `npm test` pass.

- **Task 1.4 — Sửa biến CSS chưa định nghĩa và contrast**
  - **File:** `src/ui/tokens/primitives.json`, `src/styles/global.css` (`.btn-danger`, `.input-vapor.input-ok`, `.skip-link`, `.hero-title`), `src/pages/admin/announcements.astro:518-527`, `src/pages/admin/media.astro:468,495`, `src/styles/global.css` token `textMuted`.
  - **Bước:**
    1. Thay `--color-state-error` → `--color-error-red`, `--color-state-success` → token mới `vaporGreen`/`status-success`, `--z-toast` → `--z-index-toast`, `--z-modal` → `--z-index-modal`, `--vapor-cyan` → `--color-vapor-blue`.
    2. Thay `--text-hero` bằng token typography `--text-hero` được sinh; hoặc `clamp(2.5rem, 6vw, 5rem)` trong token.
    3. Đổi `textMuted` thành `#9480b5`; cập nhật test contrast.
    4. Chạy `npm run tokens` để sinh lại CSS/TS.
  - **Kiểm chứng:** `npm run check:design` in `0 biến chưa định nghĩa`, `textMuted contrast PASS`; `npm test -- tests/unit/build-tokens.test.ts` pass.

- **Task 1.5 — Ratchet gate design**
  - **Bước:** cập nhật `artifacts/ui-design.json` với baseline mới: undefined vars 0, style hex 51 (chưa đổi), contrast đạt; fail nếu tăng. Thêm `check:design` vào README/CHANGELOG giai đoạn v6.
  - **Kiểm chứng:** `npm run check:design` pass; `npm run policy:ui` pass.

**Cổng ra Phase 1:** 7 gate cũ + `check:design` xanh; không còn request Google Fonts; `--font-display`/`--font-retro` có giá trị; CSS budget nằm trong trần đã duyệt.

---

### Phase 2 — Một shell, một preference, một command/search, một dialog

**Mục tiêu:** giảm hydration và xóa các hệ trùng; mọi trang công khai có một shell duy nhất, đúng nguồn preference, Ctrl+K mở đúng một hệ tìm kiếm/lệnh.

- **Task 2.1 — `ShellRuntime` + một `DialogHost` + `ToastHost`**
  - **File:** tạo `src/ui/shell/ShellRuntime.tsx`, `src/ui/shell/ToastHost.tsx`; sửa `src/ui/shell/AppShell.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/AdminLayout.astro`, `src/ui/wm95/DialogHost.tsx`, `src/ui/kernel/RetroWindow.tsx`, `src/components/NotificationBell.tsx`, `src/components/HeaderNav.astro`.
  - **Bước:**
    1. Viết test SSR cho `ShellRuntime` (render không throw); test DOM (jsdom) Ctrl+K mở đúng 1 dialog.
    2. Tạo `ShellRuntime` gom `SystemPalette`, `DialogHost`, `ToastHost`, `NotificationCenter`, và `WMHost` khi prop `wm=true`.
    3. Xóa `<DialogHost client:idle />` ở `BaseLayout.astro:161` và import tương ứng; xóa `client:load` khỏi `SearchModal`/`NotificationBell` trong `HeaderNav.astro`.
    4. Các nút SSR trong header phát `data-shell-action="search|notifications"`; `ShellRuntime` bắt click và mở panel tương ứng. Không cần hai bản DOM cho desktop/mobile.
    5. Sửa `NotificationBell.tsx`: bỏ `z-[9999]` dùng token; chỉ phát âm thanh khi `getPreferences().sound === true` và sau tương tác người dùng; thêm `aria-live` cho số chưa đọc nếu cần.
    6. Sửa ký tự hiển thị `\u2715`/`\u25A1` thành `✕`/`□` trong `DialogHost.tsx:70`, `RetroWindow.tsx:82,89`.
  - **Kiểm chứng:** `rg "client:load" src` = 0; `npm test -- tests/unit/ssr-smoke.test.tsx` pass; live/test DOM chỉ có 1 `[role="dialog"]` khi mở cảnh báo; `npm run budget:ui` cho `client:idle` giảm.

- **Task 2.2 — Gộp `SearchModal` + `CommandPalette` thành `SystemPalette`**
  - **File:** tạo `src/ui/shell/SystemPalette.tsx`; sửa `src/ui/shell/CommandPalette.tsx`, `src/components/SearchModal.tsx` (hoặc xóa sau khi thay), `src/ui/shell/keyboardManager.ts`, `src/ui/shell/defaultCommands.ts`, `src/ui/shell/AppShell.astro`, `src/components/HeaderNav.astro`; test mới `tests/unit/systemPalette.test.tsx`.
  - **Bước:**
    1. Tạo component duy nhất quản lý `open` với một listener `keydown` (`Ctrl/Cmd+K`, `/` khi không ở input, `Esc`); không dùng `registerShortcut` nếu không gọi `initKeyboardManager()`. Gọi `initKeyboardManager()` hoặc xóa cơ chế cũ để không có hai đường.
    2. Khi mở: focus input, gõ hiển thị lệnh điều hướng (từ `defaultCommands`) và kết quả `/api/search` (debounce 250 ms, abort request cũ); `↑/↓/Enter/Esc`; `role="dialog"`; `aria-activedescendant`.
    3. Sửa `defaultCommands.ts:15` trỏ `/articles` (sau khi có trang ở Phase 3) hoặc `/#journal` tạm thời; bỏ lệnh test `MEOW_INFO.EXE` khỏi public hoặc chuyển vào `/dev/kernel`.
    4. Xóa `SearchModal` khỏi `HeaderNav` và khỏi bundle; giữ `/api/search` nguyên hợp đồng.
    5. Test: Ctrl+K mở đúng 1 dialog; gõ từ khóa gọi fetch mock; Enter điều hướng; Esc đóng; không còn dialog "Bảng lệnh hệ thống" trùng.
  - **Kiểm chứng:** `npm test -- tests/unit/systemPalette.test.tsx` pass; live/probe sau deploy: `document.querySelectorAll('[role="dialog"]').length === 1` sau Ctrl+K.

- **Task 2.3 — Hợp nhất preference và FX**
  - **File:** `src/ui/services/preferenceStore.ts`, `src/ui/shell/fxBootstrap.ts`, `src/ui/shell/crt.ts`, `src/layouts/BaseLayout.astro:385-416`, `src/pages/index.astro:253-337`, `src/components/VaporCanvasHero.astro`, `tests/unit/preferenceStore.test.ts`, `tests/unit/fxAbility.test.ts`.
  - **Bước:**
    1. Nâng schema `lyc_prefs_v1` → v2 (giữ khả năng đọc v1); thêm `heroMode: "canvas" | "video" | "off"`. Migrate `vapor_crt_mode` và `hero-video-paused` một lần; xóa ghi khóa cũ.
    2. Xóa script CRT riêng ở `BaseLayout.astro:385-416`; nút CRT trong footer gọi `window.__lycSetUiMode(...)` hoặc trực tiếp `setUiMode` (nếu là island) và hiển thị trạng thái từ preference hiện tại.
    3. Sửa script trùng ở `index.astro:311-337` (đọc `parsed.prefs.uiMode`, không `parsed.uiMode`), hoặc xóa hẳn vì `ShellRuntime` đã lo.
    4. Thêm CSS thực thi `.fx-off`, `.fx-low`, `.fx-medium`, `.fx-high` hoặc `[data-fx="off"]` để tắt animation, CRT, canvas.
    5. `VaporCanvasHero`, `PixelText`, `GameDock` kiểm `getPreferences()`/`data-fx` trước khi chạy `requestAnimationFrame`; `off` chỉ vẽ một frame tĩnh.
  - **Test:** migrate v1→v2, migrate legacy, setUiMode cập nhật `data-ui-mode`/`data-fx`; `fxAbility` tests cũ vẫn pass. **Kiểm chứng:** `npm test -- tests/unit/preferenceStore.test.ts tests/unit/fxAbility.test.ts` pass; live `localStorage.getItem("vapor_crt_mode")` không còn được ghi sau khi bấm nút CRT.

- **Task 2.4 — Hoãn thông báo và gộp dải thông báo**
  - **File:** tạo `src/components/shell/AnnouncementSlot.astro`; sửa `src/layouts/BaseLayout.astro:34-72,169-250`, `src/components/MarqueeTicker.astro`, `src/components/AnnouncementPopup.astro`, `src/lib/announcementUtils.ts` (nếu cần).
  - **Bước:**
    1. Rút truy vấn `site_announcements` khỏi frontmatter `BaseLayout`; chuyển sang `AnnouncementSlot` dùng `server:defer` với fallback rỗng (hoặc endpoint nhẹ + `client:idle`, chọn cách ít JS nhất).
    2. Chỉ render một dải theo ưu tiên `popup > banner > marquee`; không hiển thị marquee + banner + popup cùng lúc. Giữ nút đóng và sessionStorage.
    3. Nếu giữ popup, không che nội dung trước khi người dùng tương tác ở lần đầu; tối đa 1 lần/session.
    4. Thêm test cho `partitionByType` hiện có nếu chưa đủ; test DOM đảm bảo không quá 1 dải.
  - **Kiểm chứng:** TTFB `/` (3 lần đo lạnh) không còn phụ thuộc truy vấn announcements; `npm test -- tests/unit/announcements.test.ts` pass; live home không còn hai dải chữ cùng lúc.

- **Task 2.5 — Viết lại `HeaderNav` desktop + thêm `MobileTabBar`**
  - **File:** `src/components/HeaderNav.astro`, tạo `src/components/shell/MobileTabBar.astro`, sửa `src/layouts/BaseLayout.astro`, `src/styles/shell.css` (mới), `src/components/MarqueeTicker.astro`.
  - **Bước:**
    1. Desktop: một thanh 48–52 px; logo trái; 5 mục chính; phải có nút tìm kiếm/lệnh, chuông (nếu đăng nhập), tài khoản/đăng nhập, đồng hồ; bỏ nút Start trùng logo.
    2. Mobile (<768 px): header gọn logo + tìm kiếm + tài khoản; thanh tab dưới 5 mục; sheet "Thêm" dùng `<dialog>` hoặc focus trap, đóng bằng Esc/backdrop, khóa scroll nền, trả focus.
    3. Bỏ `mobile-menu-drawer` cũ; mọi mục có trong tab/sheet không còn ẩn sau một nút "Menu".
    4. `aria-current="page"` cho tab đang chọn; mọi nút ≥44 px trên mobile.
  - **Kiểm chứng:** 390×844: `document.documentElement.scrollWidth === clientWidth`, thanh tab không che nội dung (padding-bottom đủ), mở/đóng sheet bằng bàn phím; `npm run stylelint` pass.

- **Task 2.6 — Bỏ audio nổi, thu gọn consent, dọn footer**
  - **File:** `src/layouts/BaseLayout.astro:258-380,490-491`, `src/components/CassettePlayer.astro`, `src/components/ConsentBanner.astro`, `src/styles/global.css` (hoặc `shell.css`).
  - **Bước:**
    1. `CassettePlayer` mặc định thu gọn thành nút trong footer/tray (hoặc popover); bỏ `fixed bottom-4 right-4`; không che nội dung, không tự tạo AudioContext trước click.
    2. `ConsentBanner`: giảm chiều cao, đặt trong safe-area, không che CTA/hero; giữ đủ 3 nút; bấm ra ngoài không tự đồng ý (không thay đổi hành vi pháp lý).
    3. Footer gọn 2 hàng trên mobile; giữ liên kết bắt buộc (terms/privacy/ai-disclosure/report/GitHub/email).
  - **Kiểm chứng:** ảnh chụp 390×844 lần đầu: consent không chiếm quá 35% chiều cao trước khi cuộn; audio không còn `position: fixed` đè nội dung; nút đóng consent ≥24 px.

- **Task 2.7 — Dọn WM: chỉ admin/cửa sổ tiện ích**
  - **File:** xóa `src/components/Win95Window.tsx`, `src/ui/shell/WindowFrame.tsx` (sau khi `rg` xác nhận 0 import); sửa `src/ui/shell/AppShell.astro`, `src/layouts/AdminLayout.astro`, `src/ui/wm95/WMHost.tsx`, `src/ui/wm95/Taskbar.tsx`, `src/ui/shell/defaultCommands.ts`.
  - **Bước:**
    1. Thêm prop `wm?: boolean` cho `AppShell`, mặc định false; `AdminLayout` truyền `wm={true}`.
    2. `WMHost` chỉ render khi `wm`; public không tải `WMHost`/`Taskbar`/`WindowFrame`.
    3. Nếu giữ nút Start trong taskbar admin, gắn hành động mở danh sách ứng dụng; nếu không, bỏ nút.
    4. Xóa lệnh mở cửa sổ rỗng khỏi public; giữ trong `/dev/kernel` hoặc admin.
  - **Kiểm chứng:** `rg "Win95Window|ui/shell/WindowFrame" src` rỗng; `npm run build` JS giảm; `npm run budget:ui` xanh.

**Cổng ra Phase 2:** `client:load = 0`; `client:idle ≤ 2` (mục tiêu 1); Ctrl+K mở đúng một SystemPalette; một DialogHost; one preference store; `/` và `/gallery` không còn floating audio che nội dung; 7 gate + `check:design` xanh.

---

### Phase 3 — Mặt nội dung biên tập: trang chủ, `/articles`, trình đọc

**Mục tiêu:** áp dụng hướng A trên nền tối cho ba trải nghiệm đọc chính; thêm trang mục lục bài viết còn thiếu; sửa lỗi ảnh/overflow/CTA trên mobile.

- **Task 3.1 — Trang chủ biên tập (Night Catalog)**
  - **File:** `src/pages/index.astro`, `src/components/RibbonCard.astro`, `src/components/CrtMonitorFrame.astro`, `src/components/ServerStatusWidget.astro`, `src/components/CatAiGreetingBanner.astro`, `src/components/games/GameDock.astro`, `src/components/VaporCanvasHero.astro`, tạo `src/components/editorial/SectionMasthead.astro`, `src/components/editorial/ArticleCard.astro`.
  - **Bước:**
    1. Sắp xếp lại trang chủ theo thứ tự: masthead (tên tạp chí + câu dẫn + CTA) → Spotlight chính → Tường tranh cộng đồng → Tạp chí (danh sách bài) → ARCADE gọn; ServerStatus chuyển vào footer/system menu hoặc thu gọn.
    2. Hero desktop giữ canvas + sunset; mobile dùng poster tĩnh/CSS (không render `<video>` hoặc `preload="none"`). Không để `<video>` là LCP trên mobile.
    3. Thay `<img>` trong `RibbonCard.astro:78`, `index.astro:222` bằng `RetroImage`/URL Cloudinary có transform; đặt `width`/`height`/`aspect-ratio`.
    4. Bỏ `sticker` che tiêu đề, màu nền olive chói mặc định nếu làm giảm hierarchy; dùng token surface/panel. Giữ ribbon tint làm điểm nhấn nhỏ, không dùng 8 màu tươi đồng thời ở upper fold.
    5. Mobile: kiểm 390×844, ảnh và CTA chính xuất hiện trong viewport đầu; không tràn ngang.
  - **Kiểm chứng:** live/probe `/` mobile: `scrollWidth=390`, LCP không phải VIDEO, LCP ≤ 2.500 ms; ảnh đầu ≤ 150 KB; desktop LCP ≤ 2.500 ms; ảnh chụp trước/sau lưu ở `docs/redesign-v6/`.

- **Task 3.2 — Tạo trang `/articles` (mục lục tạp chí)**
  - **File:** tạo `src/pages/articles/index.astro`; sửa `src/ui/shell/defaultCommands.ts:15`; tạo `src/components/editorial/ArticleCard.astro`; test mới `tests/unit/articleIndex.test.ts` (kiểm dữ liệu lọc publish/sắp xếp nếu tách helper).
  - **Bước:**
    1. Truy vấn `articles` đã publish, sắp xếp `published_at`/`created_at`, hiển thị grid/list với ảnh tối ưu, tiêu đề, trích đoạn, ngày, tag.
    2. Empty state dùng `RetroEmptyState`; có link RSS và link về trang chủ.
    3. Thêm mục "Tạp chí" trên header/tab trỏ `/articles` (hoặc `/` nếu trang chủ đã đủ; nhưng `/articles` phải tồn tại).
  - **Kiểm chứng:** `curl -s -o NUL -w "%{http_code}" http://localhost:4321/articles` trả `200` sau `npm run dev`; `npm test` pass; lệnh palette "Tạp chí — bài viết" không còn 404.

- **Task 3.3 — Trình đọc bài viết v6**
  - **File:** `src/pages/articles/[slug].astro`, tạo `src/components/article/ArticleChrome.astro`, `ArticleToc.astro`, `ReadingProgress.astro` (có thể tách từ code hiện tại); sửa `src/components/BookmarkButton.tsx`; test mới `tests/unit/articleReader.test.ts` cho helper TOC/anchor.
  - **Bước:**
    1. Thêm `id: dbArticle.id` vào object `article` trong frontmatter (sửa F-07); truyền `articleId={article.id}`.
    2. Thay ảnh bìa thô (dòng 406-410) bằng `RetroImage` + tỉ lệ cố định 16/9; kiểm URL sinh ra có `f_auto,q_auto,w_...`; thêm `fetchpriority="high"` cho ảnh bìa nếu là LCP.
    3. Tạo `ArticleChrome`: desktop giữ tiêu đề + meta + nút lưu/chia sẻ/in trong 1 hàng gọn; mobile chỉ hiển thị "Quay lại", "Lưu", "Chia sẻ" và nút "Tuỳ chọn đọc" mở sheet (font, cỡ chữ, đêm, zoom). Thanh WordPad đầy đủ thành disclosure.
    4. Tạo `ArticleToc`: sticky sidebar ≥1280 px; `<details>` sau tiêu đề ở mobile; scrollspy IntersectionObserver; anchor có `scroll-margin-top` cho header sticky.
    5. Giữ thanh tiến trình đọc; thêm `aria-label` và không chiếm focus.
    6. Sửa `body`/wrapper gây tràn 6 px ở 390 px (kiểm phần tử `min-h-screen`, `.win95-container`, toolbar `min-width`); không dùng `overflow-x: hidden` để che.
    7. Print stylesheet: ẩn shell/CRT/controls, chữ đen nền trắng, hiện URL nếu cần.
  - **Kiểm chứng:** 390 px: `document.documentElement.scrollWidth === 390`; ảnh bìa ≤ 150 KB; nút lưu bài nhận đúng `articleId`; CLS ≤ 0,1; các nút đích ≥ 44 px trên mobile; `npm test` pass.

- **Task 3.4 — Thống nhất trang dossier: `/about`, `/ai`, `/ai-security`, `/ai-disclosure`, pháp lý**
  - **File:** `src/pages/about.astro`, `src/components/ai/AiIntroLanding.astro`, `src/pages/ai-security.astro`, `src/pages/ai-disclosure.astro`, `src/pages/privacy.astro`, `src/pages/terms.astro`, `src/pages/report.astro`, `src/pages/login.astro`; tạo `src/components/editorial/ProsePage.astro` (hoặc `DossierLayout.astro`).
  - **Bước:**
    1. Sửa tràn hero `/about` (desktop 1754>1371, mobile 477>373) bằng `min-width: 0`, `clamp()`, `overflow-wrap: anywhere`, bỏ chiều rộng cố định lớn.
    2. Sửa tràn hero `/ai` (desktop 1754>1371, mobile 477>373).
    3. Token hóa 51 hex trong `<style>` của `about` (9), `AiIntroLanding` (18), `BannedNotice` (16), `UnauthorizedAccessNotice` (5), `admin/announcements` (3); thay bằng `var(--color-*)` hoặc token mới.
    4. Giữ nội dung pháp lý nguyên văn; chỉ đổi shell/typography/spacing; kiểm heading hierarchy.
    5. Thêm `public/manifest.webmanifest` + `theme-color` + ảnh OG nội bộ vào `BaseLayout` (chi tiết ở Phase 7).
  - **Kiểm chứng:** `/about` và `/ai` 390 px: 0 phần tử `scrollWidth > clientWidth`; `npm run check:design` style hex giảm; `npm test` pass.

**Cổng ra Phase 3:** `/`, `/articles`, `/articles/:slug`, `/about`, `/ai` đạt 390 px không tràn; ảnh bài viết không còn 6 MB; 7 gate + `check:design` xanh; CSS trong trần D7.

---

### Phase 4 — Gallery và pipeline ảnh

**Mục tiêu:** mọi ảnh nội dung đi qua một pipeline có transform/srcset/kích thước; gallery và trang chi tiết nhanh, đẹp, truy cập được trên mobile/desktop.

- **Task 4.1 — Hoàn thiện `RetroImage` + helper Cloudinary**
  - **File:** `src/ui/kernel/RetroImage.tsx`, `src/ui/kernel/RetroImage.astro`, `src/components/LazyImage.tsx`, `src/lib/cloudinary.ts`, test mới `tests/unit/retroImage.test.ts`.
  - **Bước:**
    1. Viết test trước cho `cloudinarySrc`/`buildCloudinarySrcSet`: với `https://res.cloudinary.com/demo/image/upload/v123/a.png`, sinh `src` có `f_auto,q_auto,w_1200,c_limit/` và `srcset` 400/800/1200/1600; URL không phải Cloudinary trả nguyên trạng.
    2. Thay `src` gốc bằng URL transform (không để fallback tải file gốc); `srcset` width descriptors; `sizes`; `width`/`height` bắt buộc hoặc `aspect`; `decoding="async"`; `fetchpriority` prop.
    3. Sửa `RetroImage.tsx:47` chuỗi hiển thị `\u26A0\uFE0F` thành ký tự đúng (nếu đang hiển thị sai).
    4. Thay toàn bộ `<img>` ảnh nội dung ở các file `src/components/**`, `src/pages/**`; giữ logo/favicon là SVG tĩnh, avatar có thể dùng transform nhỏ `w_96`.
  - **Kiểm chứng:** `npm test -- tests/unit/retroImage.test.ts` pass; `rg -n "<img" src` chỉ còn trong `RetroImage` và các ngoại lệ được ghi chú; `npm run build` xanh.

- **Task 4.2 — Gallery grid, toolbar và trang chi tiết**
  - **File:** `src/components/GalleryGrid.tsx`, `src/components/gallery/GalleryCard.tsx`, `src/components/gallery/GalleryToolbar.tsx`, `src/components/LazyImage.tsx`, `src/pages/gallery/index.astro`, `src/pages/gallery/[id].astro`, `src/pages/favorites.astro`.
  - **Bước:**
    1. Thu gọn `SYSTEM_STATUS.LOG` trên mobile thành 1 dòng + nút mở; toolbar lọc/tìm/sắp xếp gom vào 1–2 hàng hoặc disclosure.
    2. Card dùng `RetroImage` với tỉ lệ ổn định (không `aspect-auto` gây nhảy); favorite button luôn hiện trên touch (`sm:opacity-0` chỉ cho hover).
    3. Trang chi tiết `/gallery/[id]:112-116` thay ảnh gốc bằng `RetroImage`, thêm `width/height`/aspect; metadata ưu tiên tiêu đề, tác giả, hành động.
    4. Trì hoãn đăng ký realtime Supabase của `GalleryGrid` tới `requestIdleCallback`/sau khi gallery hiển thị để giảm main-thread lúc LCP; giữ fetch SSR ban đầu.
    5. Giữ deep link `?view=<id>` và hành vi back/forward; không phá test `galleryRebuild.test.tsx`.
  - **Kiểm chứng:** `/gallery` live mobile 390 px không tràn; ảnh card có srcset; JS truyền `/gallery` không tăng so với baseline 159.349 B; `npm test -- tests/unit/galleryRebuild.test.tsx tests/unit/galleryQuery.test.ts` pass.

- **Task 4.3 — Lightbox v2 (giữ tính năng, chỉnh độ đo)**
  - **File:** `src/components/GalleryLightbox.tsx`.
  - **Bước:** kiểm tra focus trap, `Esc`, phím mũi tên, đích chạm ≥44 px trên mobile, `aria-live` khi đổi ảnh; ảnh preload qua Cloudinary transform; không đổi hành vi deep link. Thêm test jsdom cho đóng/mở bằng bàn phím.

**Cổng ra Phase 4:** 0 ảnh Cloudinary gốc; tất cả ảnh nội dung có srcset/kích thước; gallery mobile gọn; 7 gate + `check:design` xanh.

---

### Phase 5 — AI, Admin và các trang tài khoản

**Mục tiêu:** các màn còn lại cùng ngôn ngữ thị giác và component; admin dùng một DataGrid; không còn toast/dialog tự dựng.

- **Task 5.1 — Trang AI**
  - **File:** `src/components/ai/AiIntroLanding.astro`, `src/components/AiChatStation.tsx`, `src/components/AiChatWindow.tsx`, `src/pages/ai.astro`, `src/styles/shell.css`/`editorial.css`.
  - **Bước:** sửa font/tràn hero; thay 18 hex style bằng token; rút gọn heading siêu lớn nếu tràn 390 px; giữ CTA "Đăng nhập để mở trạm" và "Xem triển lãm trước"; `AiChatStation` vẫn chỉ mount khi `showChat`; kiểm 390/1440 và trạng thái `first-run`, `ready`, `banned`.
  - **Kiểm chứng:** `/ai` 390 px 0 overflow; `AiChatStation` SSR test cũ pass; `npm run build` JS không tăng quá 5.000 B.

- **Task 5.2 — Admin DataGrid + toast chung**
  - **File:** tạo `src/ui/kernel/RetroDataGrid.tsx` (hoặc trong `src/ui/kernel/`), sửa `src/pages/admin/articles/index.astro`, `comments.astro`, `users.astro`, `submissions.astro`, `trash.astro`, `media.astro`, `announcements.astro`, `src/components/UserManagementActions.tsx`, `src/components/AdminLayout.astro` (nếu cần), `src/ui/shell/ToastHost.tsx`.
  - **Bước:**
    1. Chuyển `UserManagementActions` toast inline sang `toastService`/`ToastHost`.
    2. Tạo `RetroDataGrid` typed: cột, sort, filter/search, pagination (dùng `src/components/admin/adminTable.ts`), selection/bulk, loading/empty/error, responsive cuộn ngang có nhãn.
    3. Áp dụng cho tối thiểu 5 bảng chính: articles, comments, users, submissions, trash; các bảng còn lại dùng tối thiểu khung/empty state chung.
    4. Giữ nguyên mutation/API và quyền; không đổi SQL.
  - **Kiểm chứng:** `npm test -- tests/unit/adminTable.test.ts` pass; các trang admin typecheck/build; bảng mobile không tràn root; chỉ có một hệ toast.

- **Task 5.3 — Tài khoản, gửi tranh, yêu thích, đăng nhập**
  - **File:** `src/pages/login.astro`, `src/pages/submit.astro`, `src/components/SubmissionWizard.tsx`, `src/pages/profile/edit.astro`, `src/components/ProfileEditor.tsx`, `src/pages/profile/[userId].astro`, `src/pages/favorites.astro`, `src/pages/bookmarks.astro`, `src/pages/artists.astro`.
  - **Bước:** dùng chung `FormField`/`RetroInput`/`RetroButton`/`RetroEmptyState`; nút chính ≥44 px trên mobile; form có `aria-describedby` cho lỗi; không còn `<img>` gốc; trang profile/favorites/bookmarks có empty state rõ.
  - **Kiểm chứng:** SSR smoke/test hiện có pass; 390 px không tràn; `rg "<img"` còn lại đúng các file ngoại lệ.

**Cổng ra Phase 5:** toàn bộ trang công khai chính và admin dùng kernel/shell mới; 7 gate + `check:design` xanh.

---

### Phase 6 — Mobile, accessibility và chuyển động

**Mục tiêu:** đạt hành vi tốt trên 390/320 px và bàn phím/AT; mọi hiệu ứng có phanh; phản hồi hệ thống nhất quán.

- **Task 6.1 — Kiểm và sửa responsive toàn bộ route công khai**
  - **File:** các page/component còn tràn; `src/styles/base.css`, `shell.css`, `editorial.css`.
  - **Bước:** chạy probe ở 320×568, 390×844, 768×1024, 1440×900 cho 12 route chính + 12 route admin; sửa tất cả `scrollWidth > clientWidth`; bỏ `overflow-x: hidden` trên body nếu không còn cần.
  - **Kiểm chứng:** script probe in `sw === cw` cho mọi route/breakpoint; không còn phần tử con có `scrollWidth > clientWidth` ngoài các vùng cố ý cuộn ngang (bảng admin, code block) có `overflow-x: auto`.

- **Task 6.2 — Accessibility audit và sửa**
  - **File:** `src/styles/accessibility.css`, `global.css` (`.input-vapor`, `.textarea-vapor`, `.select-vapor`, `:focus-visible`), `DialogHost.tsx`, `SystemPalette.tsx`, `HeaderNav.astro`, `MobileTabBar.astro`, `ConsentBanner.astro`, `RetroButton.tsx`, `RetroWindow.tsx`.
  - **Bước:**
    1. Rà toàn bộ `outline: none` (3 chỗ), thay bằng ring rõ; thêm `:focus-visible` cho button/a/input/select/textarea/summary.
    2. Thêm `@media (forced-colors: active)` cho control, border cửa sổ, trạng thái disabled/selected.
    3. Nâng tất cả nút chức năng dưới 24×24 px (bảng 1.5), đặc biệt `win95-titlebar-btn`, nút cassette, đóng consent/menu, nút admin.
    4. Kiểm heading/landmark: một `<main>` mỗi trang, `h1` duy nhất, skip-link trỏ đúng `#main-content` (admin `#admin-main`).
    5. Chạy Lighthouse accessibility + kiểm bàn phím thủ công; lưu báo cáo vào `artifacts/` hoặc log triển khai. Không thêm dependency bắt buộc.
  - **Kiểm chứng:** `rg -n "outline:\s*none" src` = 0 (hoặc chỉ còn trong file có waiver rõ); báo cáo Lighthouse a11y ≥ 95 trên `/`, `/gallery`, `/articles/:slug`, `/ai`, `/about`; không có vi phạm critical.

- **Task 6.3 — FXBudget thực thi thật**
  - **File:** `src/styles/fx.css`, `src/ui/shell/fxBootstrap.ts`, `src/components/VaporCanvasHero.astro`, `src/components/PixelText.astro`, `src/components/games/GameDock.astro`, `src/components/CassettePlayer.astro`, `src/styles/global.css`.
  - **Bước:**
    1. Thêm selector `@media (prefers-reduced-motion: reduce)` và `[data-fx="off"]`/`.fx-off` tắt animation, transition; `[data-fx="low"]` tắt hiệu ứng nặng.
    2. Thêm `isFxEnabled()` đọc `document.documentElement.dataset.fx`; các canvas loop dừng/không bắt đầu khi `off`/`low` (trừ một frame tĩnh); `GameDock` pause khi `document.hidden` và khi off.
    3. CRT overlay chỉ hiện khi `uiMode === "crt"` hoặc `data-fx="high"`; mặc định catalog sạch scanline nặng.
    4. Audio chỉ sau gesture, tôn trọng `sound`; không tự phát.
  - **Kiểm chứng:** `prefers-reduced-motion: reduce`: 0 animation đang chạy (`document.getAnimations().length === 0` sau khi ổn định, trừ animation cần thiết đã ghi allowlist); `[data-fx="off"]` cho 0 long task canvas; `npm test -- tests/unit/fxAbility.test.ts` pass.

- **Task 6.4 — Toast/live region/loading/empty/error thống nhất**
  - **File:** `src/ui/shell/ToastHost.tsx` (mới), các component gọi toast (`BookmarkButton`, `FavoriteButton`, `ReactionBar`, `SubmissionWizard`, `ProfileEditor`, `UserManagementActions`, `AiChatStation`), `ErrorBoundary.tsx`, `AnnouncementPopup.astro`.
  - **Bước:** tạo service `toast(message, tone)` dùng một host; đảm bảo `aria-live="polite"`; thay các thông báo rời rạc ở `UserManagementActions`; giữ ErrorBoundary BSOD-mini; thêm trạng thái loading/empty cho các island lớn.
  - **Kiểm chứng:** test SSR/host; không còn `alert()`/`confirm()` (ui-audit = 0); bấm lưu/yêu thích/comment hiện toast một lần.

**Cổng ra Phase 6:** mọi route chính 390/320 px không tràn; 0 vi phạm focus/target size/contrast đã ghi; reduced-motion tắt sạch; 7 gate + `check:design` xanh.

---

### Phase 7 — Hiệu năng, gate cuối, PWA, QA và phát hành

**Mục tiêu:** đóng gate, đo lại bằng chứng trước/sau, cập nhật tài liệu và có đường rollback.

- **Task 7.1 — Ratchet ngân sách cuối**
  - **File:** `artifacts/ui-budgets.json`, `artifacts/ui-policy-count.json`, `artifacts/ui-design.json`, `scripts/check-budgets.mjs`, `scripts/check-ui-policy.mjs`.
  - **Bước:** đặt `client:load: 0`, `client:idle: 2` (hoặc 1 nếu chỉ ShellRuntime), `client:visible: 16`, `bundle_files` theo thực tế; giữ JS ≤ 680.000 B; CSS theo D7 (250.000 tạm hoặc 226.000); cập nhật `ui-policy-count.json` theo số hex markup còn lại (mục tiêu 0); ghi rõ mọi waiver còn lại trong `docs/runbooks/WAIVERS.md` với owner/hạn.
  - **Kiểm chứng:** `npm run build && npm run budget:ui && npm run policy:ui && npm run check:design` đều exit 0; output ghi số thực tế.

- **Task 7.2 — PWA tối thiểu và tài nguyên nội bộ**
  - **File:** tạo `public/manifest.webmanifest`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/og-default.png` (hoặc `.webp`); sửa `src/layouts/BaseLayout.astro:25,75-106`.
  - **Bước:** thêm manifest (`name`, `short_name`, `start_url`, `display: standalone`, `theme_color`, `background_color`, icons); thêm `<link rel="manifest">`, `<meta name="theme-color">`; thay OG mặc định Unsplash bằng ảnh nội bộ; không thêm service worker nếu chưa cần offline (tránh cache phức tạp).
  - **Kiểm chứng:** `/manifest.webmanifest` trả 200; HTML head có manifest; không còn URL Unsplash trong `BaseLayout.astro:25`.

- **Task 7.3 — QA matrix và đo lại**
  - **Bước:** chạy cho các route: `/`, `/articles`, `/articles/:slug`, `/gallery`, `/gallery/:id`, `/artists`, `/ai`, `/about`, `/submit`, `/login`, `/privacy`, `/terms`, `/404`, `/admin`; ở 320/390/768/1440; đo lại bảng 1.2; chạy `npm run typecheck && npm run test && npm run lint && npm run stylelint && npm run build && npm run policy:ui && npm run budget:ui && npm run check:design`; kiểm JS tắt (nội dung chính vẫn đọc được); kiểm bàn phím; kiểm reduced-motion.
  - **Kiểm chứng:** ghi bảng before/after vào mục "TIẾN ĐỘ TRIỂN KHAI" và `docs/redesign-v6/`; lưu log lệnh; tất cả 7 gate + gate mới xanh; LCP/CLS/INP đạt ngưỡng hoặc có waiver nêu rõ lý do.

- **Task 7.4 — Tài liệu, rollback và phát hành**
  - **File:** `CHANGELOG.md`, `docs/runbooks/ROLLBACK.md` (nếu cần), `docs/runbooks/WAIVERS.md`, `README.md` (mục V6), `docs/redesign-v6/sketches/README.md` (ghi chú hướng đã chọn).
  - **Bước:** ghi thay đổi, quyết định ngân sách, số đo trước/sau; kiểm tra rollback `wrangler rollback lovelyyellowcat` hoặc `git revert`; deploy theo CI hiện có (7 gate trước deploy).
  - **Kiểm chứng:** `git status` sạch sau commit; live site trả 200 cho 12 route; ghi nhận ngày giờ đo.

**Cổng ra Phase 7:** toàn bộ checklist mục 8 hoàn tất; báo cáo kết thúc trong thư mục `docs/redesign-v6/` và log trong kế hoạch.

---

## 5. Bản đồ file

### 5.1 Thêm mới

| Đường dẫn | Vai trò |
|---|---|
| `docs/adr/ADR-0005-v6-catalog-oasis.md` | Quyết định D1–D9, hướng A+B, ngân sách |
| `scripts/check-design-system.mjs` | Gate kiểm biến CSS chưa định nghĩa, hex trong style, contrast |
| `scripts/lib/ui-gates.mjs` (nếu tách) | Helper thuần cho gate, test được |
| `artifacts/ui-design.json` | Baseline gate design system |
| `tests/unit/ui-gates.test.ts` | Test đếm hydration/bundle |
| `tests/unit/systemPalette.test.tsx` | Test Ctrl+K duy nhất, tìm kiếm/lệnh |
| `tests/unit/retroImage.test.ts` | Test Cloudinary src/srcset/width/height |
| `tests/unit/articleReader.test.ts` | Test TOC/anchor/reading helpers (nếu tách) |
| `tests/unit/shellRuntime.test.tsx` | Test SSR ShellRuntime, một dialog |
| `tests/unit/mobileNav.test.ts` (hoặc jsdom) | Test tab/sheet mobile, focus trả về |
| `src/ui/shell/ShellRuntime.tsx` | Island `client:idle` duy nhất chứa palette/dialog/toast/notifications/WM admin |
| `src/ui/shell/SystemPalette.tsx` | Gộp SearchModal + CommandPalette |
| `src/ui/shell/ToastHost.tsx` | Toast/live region toàn cục |
| `src/ui/kernel/RetroDataGrid.tsx` | Bảng admin dùng chung |
| `src/components/shell/AnnouncementSlot.astro` | Thông báo `server:defer` hoặc nhẹ, một dải |
| `src/components/shell/MobileTabBar.astro` | Thanh tab dưới cho mobile |
| `src/components/editorial/SectionMasthead.astro` | Masthead/section heading biên tập |
| `src/components/editorial/ArticleCard.astro` | Thẻ bài viết dùng chung |
| `src/components/editorial/ProsePage.astro` | Layout bài dài/pháp lý/dossier |
| `src/components/article/ArticleChrome.astro` | Hàng tiêu đề/meta/hành động bài viết |
| `src/components/article/ArticleToc.astro` | Mục lục sticky/mobile disclosure |
| `src/components/article/ReadingProgress.astro` | Thanh tiến trình đọc |
| `src/pages/articles/index.astro` | Mục lục tạp chí (route mới) |
| `src/styles/fonts.css` | `@font-face` nội bộ |
| `src/styles/base.css`, `components.css`, `editorial.css`, `shell.css`, `accessibility.css`, `fx.css` | Tách `global.css` theo layer |
| `public/fonts/jetbrains-mono-*.woff2`, `public/fonts/vt323-*.woff2`, `public/fonts/OFL.txt` | Font tự chủ |
| `public/manifest.webmanifest`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/og-default.png` | PWA tối thiểu + OG nội bộ |

### 5.2 Sửa trực tiếp

| Nhóm | File | Thay đổi chính |
|---|---|---|
| Token/CSS | `src/ui/tokens/primitives.json`, `semantic.json`, `token-allowlist.json`, `src/styles/tokens.gen.css`, `src/styles/global.css` | DTCG, token thiếu, contrast, layer, xóa style chết |
| Gate | `scripts/build-tokens.mjs`, `scripts/check-budgets.mjs`, `scripts/check-ui-policy.mjs`, `scripts/ui-audit.mjs`, `package.json` | Quét đúng phạm vi, `check:design`, baseline |
| Baseline | `artifacts/ui-budgets.json`, `artifacts/ui-policy-count.json`, `artifacts/ui-baseline.json` | Cập nhật theo quyết định và số đo mới |
| Shell | `src/ui/shell/AppShell.astro`, `fonts.ts`, `fxBootstrap.ts`, `crt.ts`, `defaultCommands.ts`, `keyboardManager.ts`, `CommandPalette.tsx`, `src/ui/wm95/DialogHost.tsx`, `Taskbar.tsx`, `WMHost.tsx`, `WindowFrame.tsx` | Một island, một dialog, một palette, admin-only WM |
| Layout | `src/layouts/BaseLayout.astro`, `src/layouts/AdminLayout.astro` | Bỏ DialogHost trùng, announcement defer, header/footer v6, consent/audio |
| Kernel | `src/ui/kernel/RetroButton.tsx`, `RetroWindow.tsx`, `RetroInput.tsx`, `RetroImage.tsx`, `RetroImage.astro`, `ErrorBoundary.tsx` | Sửa escape, touch target, ảnh transform/srcset, focus/forced-colors |
| Preference/services | `src/ui/services/preferenceStore.ts`, `fxAbility.ts`, `telemetry.ts` | Schema v2, migrate legacy, `data-fx` thực thi |
| Header/nav | `src/components/HeaderNav.astro`, `src/components/MarqueeTicker.astro`, `src/components/CassettePlayer.astro`, `src/components/ConsentBanner.astro` | Thanh trên cùng, tab dưới, audio/consent gọn |
| Nội dung chính | `src/pages/index.astro`, `src/pages/articles/[slug].astro`, `src/pages/gallery/index.astro`, `src/pages/gallery/[id].astro`, `src/pages/artists.astro`, `src/pages/about.astro`, `src/pages/ai.astro`, `src/components/ai/AiIntroLanding.astro` | Bố cục biên tập, sửa ảnh/tràn |
| Component nội dung | `src/components/RibbonCard.astro`, `CrtMonitorFrame.astro`, `ServerStatusWidget.astro`, `CatAiGreetingBanner.astro`, `games/GameDock.astro`, `VaporCanvasHero.astro`, `PixelText.astro`, `GalleryGrid.tsx`, `gallery/GalleryCard.tsx`, `gallery/GalleryToolbar.tsx`, `GalleryLightbox.tsx`, `LazyImage.tsx` | Ảnh, hierarchy, responsive, FX |
| AI/Admin | `src/components/AiChatStation.tsx`, `AiChatWindow.tsx`, `ArticleEditor.tsx`, `UserManagementActions.tsx`, `ProfileEditor.tsx`, `SubmissionWizard.tsx`, `BookmarkButton.tsx`, `FavoriteButton.tsx`, `ReactionBar.tsx`, `RealtimeComments.tsx`, `NotificationBell.tsx`, `CloudinaryUpload.tsx` | Dùng shell/toast/dialog/ảnh/kernel |
| Trang admin | `src/pages/admin/index.astro`, `articles/index.astro`, `articles/new.astro`, `articles/[id]/edit.astro`, `submissions.astro`, `comments.astro`, `users.astro`, `analytics.astro`, `announcements.astro`, `trash.astro`, `media.astro`, `settings.astro` | DataGrid/toast, bỏ style trùng, responsive |
| Trang công khai | `src/pages/bookmarks.astro`, `favorites.astro`, `login.astro`, `privacy.astro`, `report.astro`, `submit.astro`, `terms.astro`, `ai-security.astro`, `ai-disclosure.astro`, `profile/edit.astro`, `profile/[userId].astro`, `dev/kernel.astro` | Đồng bộ shell/typography/form |
| Trang lỗi/độc lập | `src/pages/404.astro`, `banned.astro`, `unauthorized.astro`, `src/components/BannedNotice.astro`, `UnauthorizedAccessNotice.astro` | Font nội bộ, token, bỏ Google Fonts riêng |
| Tài liệu | `CHANGELOG.md`, `README.md`, `docs/runbooks/WAIVERS.md`, `docs/redesign-v6/sketches/README.md` | Ghi kết quả v6, waiver, hướng đã chọn |

### 5.3 Xóa / ngừng dùng

| Đường dẫn | Lý do |
|---|---|
| `src/components/Win95Window.tsx` | 0 import, adapter chết |
| `src/ui/shell/WindowFrame.tsx` | 0 import, trùng `src/ui/wm95/WindowFrame.tsx` |
| `src/components/SearchModal.tsx` | Sau khi gộp vào `SystemPalette.tsx`; kiểm `rg "SearchModal" src` = 0 trước khi xóa |
| Script CRT inline trong `src/layouts/BaseLayout.astro:385-416` | Thay bằng `preferenceStore` v2 |
| Khóa legacy ghi mới `vapor_crt_mode`, `hero-video-paused` | Chỉ đọc để migrate; không ghi mới |
| `static`/`<link>` Google Fonts trong `AppShell.astro`, `404.astro`, `banned.astro`, `unauthorized.astro` | Thay bằng font nội bộ |
| `public/videos/hero-bg.mp4` (không xóa ngay) | Giữ file nhưng **không bao giờ tải tự động**; có thể thay bằng bản nén/nhỏ hơn ở phase sau |

---

## 6. Quality gates và chỉ tiêu

| Gate | Chỉ số | Hiện tại | Mục tiêu v6 | Cách đo |
|---|---|---:|---:|---|
| CI 1 | `npm run typecheck` | pass (27/12/2026) | pass | GitHub Actions `deploy.yml` |
| CI 2 | `npm run test` | 37 file / **344 test** pass | ≥ 44 file / ≥ 380 test pass | `vitest run` |
| CI 3 | `npm run lint` | pass — `LINT DEBT OK (tổng hiện tại: 0 / baseline 0)` | pass | `eslint` |
| CI 4 | `npm run stylelint` | pass (27/12/2026) | pass | `stylelint` |
| CI 5 | `npm run build` | pass; 43 file JS/CSS | pass | `astro build` + prebuild token |
| CI 6 | `npm run policy:ui` | 139 hex markup / 142 — PASS | 0 hex mới; giảm dần, mục tiêu 0 | `check-ui-policy.mjs` |
| CI 7 | `npm run budget:ui` | JS 675.189/680.000; chunk 208.309/210.000; CSS 220.296/226.000; load 0/4 (gate cũ), idle 1/6 (gate cũ), visible 14/16 | JS ≤ 680.000; chunk ≤ 210.000; CSS ≤ 250.000 (D7) hoặc 226.000; load 0; idle ≤ 2; visible ≤ 16; bundle_files đúng | `check-budgets.mjs` sau khi sửa |
| Gate mới | `npm run check:design` | chưa có | PASS: 0 undefined var, 0 hex style mới, contrast pass | `scripts/check-design-system.mjs` |
| Đo runtime | LCP (lab) | 2.400 ms `/` desktop, 1.444 `/gallery` desktop | ≤ 2.500 ms mọi route đã đo | CDP probe, cache tắt |
| Đo runtime | CLS | 0–0,1374, 0,0001 | ≤ 0,1 ổn định | CDP probe + 5 lần lặp |
| Đo runtime | INP/tương tác mẫu | 40–112 ms; long task max 281 ms | ≤ 200 ms; long task chính ≤ 200 ms | Event Timing/PerformanceObserver |
| Đo runtime | TTFB `/` | 914 ms desktop (lab) | ≤ 800 ms, phấn đấu ≤ 500 ms | CDP Navigation Timing |
| Layout | Tràn ngang | bài viết 6 px ở 390 px; `/about`, `/ai` có con tràn | 0 ở 320/390/768/1440 | probe `sw===cw` + danh sách phần tử |
| Ảnh | Payload ảnh bài viết | 6.373.694 B | ≤ 500 KB; bìa ≤ 150 KB | CDP resource entries + Cloudinary URL |
| A11y | Touch target; contrast; focus | nhiều nút 16–32 px; muted 2,60:1; 3 `outline:none` | ≥24×24 (44 mobile); muted ≥4,5:1; 0 `outline:none` mới; forced-colors fallback | quét CSS + Lighthouse |
| Fonts | Request bên thứ ba | 1 CSS + 3 họ Google | 0 | CDP resource entries + `rg` |
| Security | Khóa Cloudinary trong `wrangler.jsonc` | có tên biến (không chép giá trị) | Xoay khóa, chuyển secret, xóa khỏi file (D9) | kiểm `wrangler.jsonc` + Cloudflare secret |

---

## 7. Rủi ro, rollback và quyết định cần duyệt

### 7.1 Quyết định cần chủ dự án duyệt

| Mã | Quyết định | Đề xuất (mặc định thực hiện) | Ảnh hưởng nếu duyệt / không duyệt |
|---|---|---|---|
| **D1** | Hướng thiết kế v6 | A cho nội dung + B cho vỏ thu gọn; C làm DENSE tùy chọn sau Phase 7 | Định hướng toàn bộ phase 2–5 |
| **D2** | Phụ thuộc dev/test | Không thêm runtime dep; giữ ESLint + Vitest; không thêm Playwright (dùng script CDP khi cần) | Nếu muốn Playwright, thêm devDependency riêng (không ảnh hưởng bundle khách) |
| **D3** | Font | Self-host JetBrains Mono 400/500/700 + VT323 400; bỏ Press Start 2P + Google Fonts | Thêm file tĩnh trong `public/fonts/` nhưng bỏ request bên thứ ba; JS không đổi |
| **D4** | WM/cửa sổ | Public không dùng WM kéo thả; admin mới dùng; xóa bản trùng | Giảm 1 idle island + JS, đơn giản hóa |
| **D5** | Video hero | Không tải video 6,12 MB trên mobile; desktop chỉ khi bấm VHS | Giảm LCP/network; mất autoplay video (hiện mặc định cũng là canvas) |
| **D6** | Telemetry | Giữ first-party `/api/ui-telemetry`, opt-in, 10%; không bên thứ ba trước consent | Không đổi quyền riêng tư đã cam kết; cần rà lại trang `/privacy` nếu đổi câu chữ |
| **D7** | Trần CSS | **Tạm nâng 226.000 → 250.000 B** cho migration v6; ratchet lại 226.000 B sau Phase 7 nếu có thể. Nếu không duyệt, giữ 226.000 B và phải cắt CSS legacy trước khi thêm | Đây là thay đổi budget duy nhất đề xuất; phải được duyệt riêng, không tự ý sửa khi đang làm phase |
| **D8** | Ratchet hydration/bundle | Sau Phase 2: `client:load 0`, `client:idle 2`, `client:visible 16`, `bundle_files` theo thực tế (43 → giảm khi gộp) | Gate phản ánh đúng thực tế; không giảm chất lượng gate |
| **D9** | Khóa Cloudinary trong `wrangler.jsonc` | Tạo khóa mới, đưa vào Cloudflare secret, xóa giá trị khỏi file/lịch sử nếu cần | Bắt buộc nếu là khóa thật; không ảnh hưởng UI nhưng là rủi ro bảo mật đã ghi trong bàn giao |

### 7.2 Rủi ro và biện pháp

| Rủi ro | Mức | Biện pháp |
|---|---|---|
| Chuỗi system font khác nhau giữa Windows/macOS/Android làm vỡ layout đã tinh chỉnh | Trung bình | Giữ font nội bộ cho tiêu đề/UI; test 390/1440 trên Chromium headless; không phụ thuộc chiều cao dòng chính xác |
| Gộp SearchModal + CommandPalette làm mất tìm kiếm hiện có | Cao | Giữ `/api/search` và hợp đồng dữ liệu; test Ctrl+K một dialog, gõ từ khóa, Enter/Esc; giữ fallback link `/articles` |
| `server:defer` cho announcement làm thay đổi thứ tự/CLS | Trung bình | Đặt slot có chiều cao cố định hoặc ẩn hẳn khi không có thông báo; kiểm CLS |
| Đổi token làm vỡ giao diện cũ | Cao | Giữ tên CSS variable cũ trong Phase 1; commit tách layer riêng; chạy build + test sau từng bước |
| CSS vượt trần 250.000 B | Trung bình | D7 là trần tạm; Phase 3–5 xóa style trùng ở about/ai/banned/unauthorized; nếu vẫn vượt, dừng thêm CSS và xin quyết định mới |
| Ghi file hỏng encoding (bài học v5) | Cao | Luôn ghi UTF-8, đọc lại và assert nội dung sau khi ghi; commit ngay sau mỗi task nhỏ |
| Mất chức năng admin/AI ngoài phạm vi UI | Cao | Không đổi API/SQL/schema; test SSR smoke + typecheck + test hiện có; QA thủ công 12 route admin |
| Ảnh Cloudinary đã có transformation sẵn bị helper cắt sai | Trung bình | Helper chuẩn hóa URL: nếu đã có `/upload/`, chèn transform sau `/upload/` và trước version `v...`; unit test cho cả URL có/không version |
| Ảnh OG/font mới vi phạm quyền bản quyền | Thấp | Chỉ dùng font OFL (JetBrains Mono, VT323) kèm license; ảnh OG tự tạo từ asset dự án |

### 7.3 Rollback

- Từng phase là một chuỗi commit nhỏ theo task; rollback bằng `git revert <commit>` cho từng task, không gộp migration token + shell + content vào một commit khổng lồ.
- Khẩn cấp production: `npx wrangler rollback lovelyyellowcat` (theo `docs/runbooks/ROLLBACK.md`).
- Preference schema v2 phải đọc được v1; nếu cần quay lại, dữ liệu người dùng `lyc_prefs_v1` vẫn tương thích.
- Không xóa `Win95Window.tsx`, `shell/WindowFrame.tsx`, `SearchModal.tsx` cho tới khi phase tương ứng đã chạy ổn định ít nhất 1 vòng QA và `rg` xác nhận 0 import; commit xóa riêng để dễ phục hồi.
- Nếu font self-host gây lỗi hiển thị tiếng Việt, fallback về `system-ui, Tahoma, Verdana, sans-serif` trong cùng file `fonts.css` và giữ `font-display: swap`; không quay lại Google Fonts mà không có quyết định mới.

---

## 8. Checklist bắt đầu

- [x] Chạy khảo sát tĩnh: design system, CSS, token, ngân sách, inventory trang/island, mức dùng kernel.
- [x] Chạy probe live 1440×900 và 390×844 cho 7 route; đo LCP/CLS, TTFB, CSS/JS, island, DOM, overflow.
- [x] Xem lại 9 ảnh chụp cũ và 10 ảnh chụp mới; phê bình thị giác 3 sketch.
- [x] Chốt hướng thiết kế đề xuất: A (nội dung) + B (vỏ thu gọn), C để sau.
- [x] Đối chiếu 5 quyết định mở của v5 với đề xuất D1–D6.
- [x] Xác định 2 yêu cầu phải có trước khi đổi giao diện: `SystemPalette` duy nhất và `DialogHost` duy nhất.
- [ ] **Chủ dự án duyệt D7 (trần CSS 250.000 B tạm thời) và D9 (xoay khóa Cloudinary).**
- [ ] Chạy Phase 0: ADR-0005, baseline ui-audit, sửa gate quét toàn `src/`, tạo `check:design`.
- [ ] Chạy Phase 1: token DTCG + font nội bộ + CSS layers.
- [ ] Chạy Phase 2: ShellRuntime + SystemPalette + preference v2 + bỏ duplicate/WM public.
- [ ] Chạy Phase 3–5: nội dung, gallery/ảnh, AI/admin/tài khoản.
- [ ] Chạy Phase 6: mobile, accessibility, FXBudget.
- [ ] Chạy Phase 7: đo lại, ratchet gate, QA, tài liệu, deploy.

---

## TIẾN ĐỘ TRIỂN KHAI

### 2026-12-27 — Khảo sát v6 hoàn tất, kế hoạch ban hành (chưa sửa mã nguồn)

**Đã làm:**
- Khảo sát tĩnh toàn bộ `src/` (173 file, 56 `.astro`, 32 `.tsx`, 78 `.ts`, 3 `.css`), đọc token/CSS/gate/layout/component chính.
- Chạy build mới và 7 gate liên quan: `npm run typecheck` → pass; `npm test` → **37 file / 344 test pass**; `npm run lint` → `LINT DEBT OK (tổng hiện tại: 0 / baseline 0)`; `npm run stylelint` → pass; `npm run build` → pass; `npm run policy:ui` → **139 hex / 142 — PASS**; `npm run budget:ui` → **JS 675.189/680.000 B, chunk 208.309/210.000 B, CSS 220.296/226.000 B**, hydration gate cũ **0/1/14** (thực tế trong `src/` **4/5/14**); `npm run check:design` chưa có (Phase 0).
- Chạy probe live 7 route × 2 viewport; phát hiện: ảnh bìa bài viết 6,16 MB, bài viết 390 px tràn 6 px, `/about`/`/ai` có phần tử con tràn, CTRL+K mở 2 SearchModal, `CommandPalette` không có listener, dialog kép do 2 `DialogHost`, `--font-retro`/`--font-display` rỗng.
- Xem 19 ảnh (9 cũ + 10 mới) và chốt đề xuất hướng thiết kế A+B.
- Viết kế hoạch này tại `tailieu/Ke_hoach_dai_nang_cap_Giao_dien_v6_CATALOG_OASIS.md`.

**Chưa làm / chờ duyệt:**
- D7 (nâng tạm trần CSS lên 250.000 B) và D9 (xoay khóa Cloudinary).
- Toàn bộ thay đổi mã nguồn của Phase 0–7.

### 2026-12-27 — Chủ dự án duyệt D7 + D9; triển khai Phase 0–7 (một đợt)

**Phase 0 — xong:** `docs/adr/ADR-0005-v6-catalog-oasis.md`; baseline `artifacts/ui-baseline.json` làm mới (169 file / 32.979 LOC); `scripts/lib/ui-gates.mjs` + test; `check-budgets.mjs` quét hydration toàn `src/` (bỏ comment) + kiểm `bundle_files`; `check-ui-policy.mjs` đếm hex trong `<style>` + kiểm hạn allowlist; gate mới `scripts/check-design-system.mjs` (`npm run check:design`) + `artifacts/ui-design.json`; `wrangler.jsonc` bỏ `CLOUDINARY_API_KEY` (D9).

**Phase 1 — xong:** token DTCG 2025.10 (`$type`/`$value`/`$description`, schema `/2`), thêm font `retro`/`display`/`reading`/`ui`, `text.hero`, role mới; `textMuted` → `#9480b5`; contrast validator mở rộng 27 cặp; self-host JetBrains Mono + VT323 (`public/fonts/`, `fonts.css`, OFL) — 0 request Google Fonts; tách `global.css` thành `base/components/editorial/fx/accessibility/shell.css` + `@layer` order; xóa 3 `outline: none`, thêm `forced-colors`; 0 biến CSS chưa định nghĩa; hex `<style>` 51 → 0 (Phase 3 xong phần token hóa).

**Phase 2 — xong:** `ShellRuntime` (một `client:idle`): `SystemPalette` (gộp SearchModal + CommandPalette, Ctrl/Cmd+K), `DialogHost` (một bản), `ToastHost` + `toastService`, `NotificationCenter`; `WMHost` chỉ admin (`wm`); bỏ 4 `client:load`; xóa `CommandPalette.tsx`, `src/ui/shell/WindowFrame.tsx`; `preferenceStore` v2 (`heroMode`, migrate legacy); `data-fx` được CSS/JS dùng thật; `AnnouncementSlot` `server:defer` một dải; `HeaderNav` SSR + `MobileTabBar` (5 tab, sheet Popover); audio vào footer, consent gọn; `defaultCommands` bỏ lệnh WM công khai. Gate: `client:load 0`, `client:idle 2`, `bundle_files 40`.

**Phase 3 — xong phần chính:** trang chủ masthead biên tập + CTA + Spotlight + Journal + ARCADE gọn, ServerStatus vào `<details>`; thêm `src/pages/articles/index.astro`; trình đọc bài: `article.id`, ảnh bìa `RetroImage` (w_800/w_1200, aspect-video), toolbar cuộn ngang mobile, ẩn nút share phụ trên mobile; /about & /ai hết tràn hero; token hóa 49 hex style; `ogImage` mặc định nội bộ `/og-default.svg`.

**Phase 4 — xong phần chính:** `RetroImage` transform cả `src` + `srcset`; LazyImage/GalleryLightbox filmstrip dùng Cloudinary transform; gallery detail dùng `RetroImage` + avatar kích thước; RibbonCard/Spotlight dùng `RetroImage`. Chưa làm: trì hoãn realtime GalleryGrid tới idle, thu gọn `SYSTEM_STATUS.LOG` mobile.

**Phase 5 — một phần:** `UserManagementActions` dùng `toastService` (bỏ toast inline hex). Chưa làm: `RetroDataGrid` dùng chung cho 5+ bảng admin; chuyển hết `<img>` phụ ở admin/profile sang `RetroImage`; rà soát trang tài khoản.

**Phase 6 — phần lớn:** touch target `touch.sm` 24px + `.win95-btn` min-height 24px + nút titlebar 24px; `ReactionBar` wrap mobile, bỏ `z-[99999]`; `forced-colors`; FX guard `data-fx=off` cho PixelText/GameDock/VaporCanvasHero; CRT overlay chỉ hiện mode CRT; mobile 7 route × 2 viewport: 0 tràn ngang, 0 exception. Chưa làm: Lighthouse/axe audit thủ công, kiểm 320px, dọn toàn bộ nút admin <24px.

**Phase 7 — phần chính:** manifest + icon SVG 192/512 + theme-color; D7 giữ trần CSS 250.000 B (thực tế 229.678 B, chưa ratchet lại 226.000 B); cập nhật CHANGELOG + WAIVERS (W-3/4/5/10); CHƯA deploy (chờ chủ dự án xoay khóa Cloudinary + đặt `wrangler secret put CLOUDINARY_API_KEY`, rồi push để CI chạy 7 gate và deploy).

**Gate cuối đợt:** typecheck pass · test 39 file / 350 pass · lint pass 0 warning · stylelint pass · build pass · policy 130/134 markup + 0/0 style · budget JS 676.536/680.000, chunk 208.309/210.000, CSS 229.678/250.000, bundle 40/40, hydration 0/2/14 · check:design 0/0/0.

**Tồn đọng:** 3 file chết (`src/components/Win95Window.tsx`, `SearchModal.tsx`, `NotificationBell.tsx`) đã hết import nhưng bị tiến trình khóa file (EPERM) nên chưa xóa được — thử lại khi rảnh; DataGrid admin; GalleryGrid idle defer; CSS chưa về 226.000 B; Lighthouse/axe; deploy.

### 2026-12-28 — Hoàn thiện tồn đọng

- **Phase 4:** GalleryGrid trì hoãn realtime tới idle; ẩn SYSTEM_STATUS.LOG trên mobile; ảnh admin/profile/artists chuyển sang RetroImage/transform.
- **Phase 5:** thêm `RetroDataGrid.astro` và áp dụng cho 5 bảng admin (users ×2, comments, articles, analytics); toast chung đã xong từ đợt trước.
- **Phase 6:** audit a11y tự động 8 route × 320/390/1440 (`artifacts/a11y-audit.json`): 0 tràn ngang root, 0 exception, 0 ảnh thiếu alt, 0 control thiếu tên; sửa select WordPad (aria-label), avatar RealtimeComments, h1 /submit, nút Win95 26px, toolbar 24px, link footer/section 24px.
- **Phase 7:** gộp font variable (6 file woff2), dọn CSS mồ côi → CSS 223.436 B, **ratchet css_total_bytes về 226.000 B** (D7 xong, W-10 resolved); thêm DENSE mode (lệnh palette + CSS); thêm Gate 6b `check:design` vào deploy.yml; tests 44 file / 367 test; manifest/og/icons đã có.
- **Gate cuối:** typecheck pass · test 44 file / 367 pass · lint pass 0 warning · stylelint pass · build pass · policy 130/130 markup + 0/0 style · budget JS 677.300/680.000, chunk 208.309/210.000, CSS 223.436/226.000, hydration 0/2/14, bundle 40/40, test files 44/≥37 · check:design 0/0/0.
- **Còn lại:** 3 file chết bị khóa file trên máy chưa xóa được (không import); vài internal overflow nhỏ ở /artists & /ai (root không tràn); cần chủ dự án xoay khóa Cloudinary + `wrangler secret put CLOUDINARY_API_KEY` rồi push để CI deploy (chưa deploy).

### 2026-12-29 — Footer mới END_OF_TAPE
- Bỏ AUDIO_DESK.EXE khỏi footer; thay bằng footer biên tập: horizon strip thu gọn, titlebar Win95, mục lục đánh số [1]–[7], cột liên kết [ ] pháp lý/RSS/GitHub, thanh trạng thái ô tín hiệu, TEST CARD 8 màu, wordmark gạch chéo neon LOVELY/YELLOWCAT, thanh dưới bản quyền + email + Quyền Riêng Tư.
- Sửa mobile-tabbar lộ trên desktop; CSS giữ 225.645/226.000 B (dọn rule chết, gộp rule, dùng win95-header + utility).

### 2026-12-29 — SERVER_MONITOR v6.2 "Trạm kiểm soát đường truyền"
- Viết lại trình bày `ServerStatusWidget.astro`: hero tín hiệu nền tối + scanline, 5 kênh dạng terminal với thanh tín hiệu 6 vạch + đèn + nhãn mono, accordion `<button aria-expanded>`, tab HẠ TẦNG dạng sơ đồ flow, tab HƯỚNG DẪN dạng terminal, modal WINHELP32 nền tối + Esc.
- Dữ liệu thật Statuspage API v2; bỏ 4 hex hard-code trong badge tổng; thêm role=tab/aria-selected; dọn 9 token màu không dùng.
- Đo local: widget rộng 310px (desktop rail) / 362px (mobile), không tràn ngang (1440/1440, 390/390); fetch live cho kết quả thật (Supabase/Cloudinary ONLINE, Cloudflare Workers DEGRADED tại thời điểm đo).

### 2026-12-29 — Trang riêng /status cho SERVER_MONITOR.EXE
- Tạo `src/pages/status.astro` (hero CRT + console tổng trạng thái + đếm ngược 30:00, 5 thẻ kênh lớn, sơ đồ hạ tầng, legend + phạm vi) và `src/lib/statusMonitor.ts` + test (45 file / 370 test).
- Trang chủ chỉ còn thẻ link gọn tới /status; xóa `ServerStatusWidget.astro`; thêm link ở footer, MobileTabBar, command palette, sitemap.
- Kiểm local 1440×900 & 390×844: `/status` không tràn ngang (1440/1440, 390/390), fetch live thật (Supabase/Cloudinary ONLINE, Cloudflare Workers DEGRADED), đếm ngược chạy, nút Quét Lại reset về 29:58.
- Gate: typecheck/test/lint/stylelint/build/policy/check:design/budget đều EXIT 0; JS 676.622/680.000 B, CSS 222.495/226.000 B, bundle 40/40, hydration 0/2/14.

### 2026-12-29 — CAT_AI_TRANSMISSION toàn chiều ngang + dọn SERVER_MONITOR khỏi trang chủ
- Bỏ hoàn toàn thẻ SERVER_MONITOR.EXE khỏi trang chủ; chỉ giữ mục [8] Trạng thái hệ thống trong INDEX // MỤC LỤC ở footer.
- Thiết kế lại CatAiGreetingBanner.astro thành banner toàn chiều ngang: mèo neon SVG động (gật đầu, vẫy đuôi, nháy mắt) + quầng mặt trời vaporwave, chữ gõ kiểu máy đánh chữ tự đổi lời chào 11s, equalizer 12 vạch, ticker chạy; rời khỏi rail và cho mục Bài viết nổi bật chiếm trọn bề ngang.
- Tối ưu CSS page chunk để giữ inline (<4 KB): CSS tổng 221.722/226.000 B, bundle 40/40.

### 2026-12-29 — Danh sách Model AI động từ Google ListModels API
- Bỏ danh sách model cứng: thêm src/lib/aiModels.ts gọi ListModels API trực tiếp từ trình duyệt (key không qua server), lọc model chat, sắp xếp mới nhất trước; cập nhật fallback tĩnh lên Gemini 4 Carbon/Neon/Hydrogen, Helium, 3.8/3.7/3.6/3.5.
- AiChatStation tự tải danh sách động, hiển thị LIVE/Dự phòng + nút làm mới; auto-fallback dùng thứ tự live; chat.ts dùng chung FALLBACK_MODEL_ORDER; thêm tests/unit/aiModels.test.ts (46 file / 379 test).
- Kiểm chứng live: ListModels trả 16 model chat (Gemini 4 Carbon/Neon/Helium/Hydrogen, 3.8, 3.7, 3.6, 3.5, 3.1, 3 Flash, alias…); key local lỗi 401 → hiện cảnh báo + 12 model dự phòng.
- Gate: JS 679.992/680.000 B, CSS 221.722/226.000 B, bundle 40/40, test 46/379.

### 2026-12-29 — Xử lý lỗi 503 UNAVAILABLE (model quá tải phía Google)
- Nguyên nhân: Google trả 503 UNAVAILABLE "high demand" cho một số model (kiểm chứng: gemini-4-hydrogen/3.8/3.7/3.6/3.5/helium lúc 503 lúc 200) — không phải lỗi key hay worker của site.
- aiStreamCore: thêm isOverloadError/isQuotaError/isAuthErrorStatus/isRetryableModelFailure/orderModelsByCooldown/modelFailureReply.
- AiChatStation: không retry cùng model với 400/401/403/404/429/503; cooldown 5 phút cho model 503/429; dừng ngay khi lỗi auth/location; thông báo 503/429 rõ ràng; auto order ưu tiên Flash-Lite ổn định (3.5-flash-lite → 3.1-flash-lite → 3-flash-preview → 3.8-flash...).
- chat.ts (server): nhận diện 503 và trả lời thân thiện. Tests: 46 file / 385 test; JS 679.880/680.000 B.

### 2026-12-30 — Cyber Cat AI v7: tinh gọn, full không gian, streaming mượt
- Thiết kế lại AiChatStation + thêm src/styles/ai.css: layout 2 cột full chiều ngang, chiều cao clamp(540px, 100dvh-300px, 940px), sidebar gọn, bubble terminal, composer sát đáy, tab full height; ai.astro thay hero/callout bằng topbar + 1 dòng thông báo.
- Fix streaming: gom SSE chunk mỗi 33ms + flush trước khi chốt; bỏ scrollIntoView smooth (gây cuộn cả trang), cuộn riêng vùng chat bằng scrollTop, auto-follow khi gần đáy + nút ↓ Tin mới nhất; memo MarkdownLines tránh parse lại tin cũ.
- Kiểm local 1440×900 & 390×844: không tràn ngang, station 1373×600 đáy 875/900; gate 8/8 EXIT 0; JS 678.672/680.000 B, CSS 225.028/226.000 B, 46 file / 385 test.

### 2026-12-30 — Gallery v7: phòng triển lãm gọn, viewer full-frame
- /gallery: header gọn thay hero + system log; toolbar 1 khối; grid auto 1/2/3 cột theo số tác phẩm; card 16:9 đồng nhất + hover zoom, giữ nguyên kiến trúc <a> + FavoriteButton sibling và toàn bộ URL/deep-link.
- GalleryLightbox: full-width topbar + dock, ảnh full stage (bỏ max-w-4xl), Zen 100dvh, filmstrip thumb lớn hơn; body scroll lock + cleanup timer; filmstrip scrollLeft thay scrollIntoView; ArrowLeft/Right preventDefault; bỏ inline minHeight (CSS .gallery-lb .win95-btn); thêm src/styles/gallery.css.
- /gallery/[id]: ảnh 8/4 cột, bỏ nút ? chết, thêm nút Xem toàn màn hình (/gallery?view=id).
- Kiểm local 1440×900 & 390×844: gallery 2 card 678×447 desktop / 375×272 mobile, lightbox ảnh 1423×618, zen + help + deep-link OK, không lỗi console/tràn ngang; tests 46 file / 385 test; JS 678.692/680.000 B, CSS 225.922/226.000 B.

### 2026-12-30 — Arcade v7: 2 mini game rõ ràng, tối ưu mobile
- Thêm section bar Arcade trên trang chủ; thiết kế lại card game ngang (canvas attract + tag file + icon + tiêu đề + mô tả + CTA) — desktop 2 thẻ 679×120, mobile 1 cột 375×96 (trước đây 183×58, mất mô tả/CTA).
- Overlay game: nền tối, titlebar gọn trên mobile, canvas fit chiều cao viewport desktop (1258×708), điều khiển cảm ứng full-width (▲▼ / D-pad 60px), HUD gọn 40px.
- Fix mobile tabbar đè overlay: body.arcade-open ẩn .mobile-tabbar + khóa scroll, khôi phục khi đóng; rút gọn CSS arcade để giữ budget.
- Kiểm local 1440×900 & 390×844: không lỗi console, không tràn ngang; test 46 file / 385 test; JS 678.851/680.000 B, CSS 225.886/226.000 B.

### 2026-12-30 — Accessibility contrast pass (WCAG AA)
- Đổi token: coffeeGreen #004d33, sealRed #8f0d17, stickerRed #d61522, vaporBlueDark #0b64a8; sửa .home-masthead background cosmic-deep; .section-bar--olive #5c5a14 giữ chữ trắng đạt 7.17.
- Thay chữ neon trên nền sáng bằng ink đậm (purple-800/blue-800/green-900/pink-800/win-darkest) toàn bộ trang public + components; giữ neon trên nền tối; sửa gradient titlebar và header thông báo.
- Quét tự động 16 trang + AI station + lightbox/article/profile: 0 lỗi contrast nền đặc (chỉ còn nút disabled).
- 8 gate EXIT 0; test 46/385; CSS 225.666/226.000 B, JS 678.939/680.000 B.
