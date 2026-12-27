# ADR-0005: v6 "CATALOG OASIS" — nội dung biên tập trên nền tối, vỏ hệ điều hành thu gọn

- **Trạng thái:** Accepted (2026-12-27) — chủ dự án duyệt D1–D9 ngày 2026-12-27
- **Ngữ cảnh:** v5 đã dựng token pipeline, kernel, WM/95, dialog service, preference store và Gallery OS, nhưng khảo sát v6 phát hiện nhiều hệ song song và lỗi cụ thể: hai `DialogHost` cùng mount, hai `SearchModal` (Ctrl+K mở hai modal), `CommandPalette` không có listener, 11 biến CSS chưa định nghĩa (248 lần dùng `font-retro`/`font-display` không có tác dụng), ảnh bìa bài viết PNG 6,16 MB, bài viết tràn 6 px ở 390 px, gate hydration chỉ quét `src/pages` nên báo sai `0/1/14` so với thực tế `4/5/14`.
- **Quyết định:**
  1. **D1 — Hướng thiết kế:** A (CATALOG.96 biên tập) cho mặt nội dung, đổi sang nền tối "Night Edition"; B (OASIS DESKTOP) cho lớp vỏ thu gọn (desktop: một thanh trên cùng + system palette; mobile: header gọn + thanh tab dưới); C (NEON TERMINAL) chỉ làm chế độ `data-density="dense"` tùy chọn sau Phase 7.
  2. **D2 — Phụ thuộc dev/test:** không thêm runtime dependency; giữ ESLint + Vitest; không bắt buộc Playwright (dùng script CDP 0 phụ thuộc khi cần đo).
  3. **D3 — Font:** self-host JetBrains Mono 400/500/700 + VT323 400 (subset latin/latin-ext/vietnamese, kèm OFL); bỏ Press Start 2P và toàn bộ Google Fonts CDN.
  4. **D4 — WM/cửa sổ:** trang công khai không dùng WM kéo thả; WM chỉ cho admin/cửa sổ tiện ích; xóa `Win95Window.tsx` và `src/ui/shell/WindowFrame.tsx` (0 import).
  5. **D5 — Video hero:** không tải `public/videos/hero-bg.mp4` (6,12 MB) trên mobile; desktop chỉ phát khi người dùng bấm VHS.
  6. **D6 — Telemetry:** giữ duy nhất telemetry first-party `/api/ui-telemetry`, opt-in, sampling 10%, không PII; không gọi bên thứ ba trước consent.
  7. **D7 — Trần CSS:** tạm nâng `css_total_bytes` 226.000 → 250.000 B cho migration v6; ratchet lại 226.000 B sau Phase 7 nếu đạt. Giữ trần JS 680.000 B và chunk lớn nhất 210.000 B.
  8. **D8 — Ratchet hydration/bundle:** sau Phase 2 đặt `client:load 0`, `client:idle 2`, `client:visible 16`; `bundle_files` phản ánh đúng thực tế (43 ban đầu, giảm dần khi gộp).
  9. **D9 — Khóa Cloudinary:** xóa `CLOUDINARY_API_KEY` khỏi `wrangler.jsonc` (đã từng bị git theo dõi); giá trị phải được xoay khóa mới trong Cloudinary và đặt bằng `wrangler secret put CLOUDINARY_API_KEY` (không commit). `PUBLIC_RECAPTCHA_SITEKEY` là khóa công khai theo thiết kế nên giữ.
  10. **Gates:** sửa `check-budgets.mjs` quét hydration toàn `src/` và kiểm `bundle_files`; `check-ui-policy.mjs` kiểm thêm hex trong `<style>` và hạn allowlist; thêm `check:design` (`scripts/check-design-system.mjs`) kiểm biến CSS chưa định nghĩa, hex style và contrast semantic.
- **Hệ quả:** lộ trình 8 phase (0–7) trong `tailieu/Ke_hoach_dai_nang_cap_Giao_dien_v6_CATALOG_OASIS.md`. Mỗi phase kết thúc khi 7 gate CI + `check:design` xanh. Không đổi nghiệp vụ dữ liệu (Supabase/Auth/AI/Cloudinary/Admin) nếu không có ADR riêng. Rollback theo từng commit task; khẩn cấp dùng `wrangler rollback lovelyyellowcat`.
