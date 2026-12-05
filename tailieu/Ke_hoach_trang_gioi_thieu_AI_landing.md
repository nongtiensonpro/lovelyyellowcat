# Kế hoạch: Trang giới thiệu /ai chuyên biệt (thay popup chặn đăng nhập)

> Trạng thái: HOÀN THÀNH (verify đầy đủ — xem §8)
> Phạm vi: `/ai` + component mới `src/components/ai/*` — không đụng pipeline khác.
> Bối cảnh: khách chưa đăng nhập / người dùng lần đầu vào `/ai` hiện chỉ thấy **popup đen kín màn hình**
> `🔒 YÊU CẦU ĐĂNG NHẬP` do `AiChatStation` bật khi `/api/ai/keys` trả 401. Không có nội dung
> giới thiệu, không có lý do "vì sao phải đăng nhập", không có lối vào cho người mới.

## 1. Mục tiêu

1. Thay popup bằng một **trang giới thiệu chuyên biệt** tại chính `/ai`, phong cách **/about**
   (dossier tối, mặt trời vaporwave, grid phối cảnh, cửa sổ terminal, jumpbar dính, đánh số section).
2. Phân biệt **3 cổng truy cập** và nội dung CTA tương ứng:
   - `signed-out` (khách): giải thích vì sao trạm AI cần tài khoản (E2EE bắt buộc) → CTA đăng nhập.
   - `first-run` (đã đăng nhập, chưa có khóa E2EE): onboarding 3 bước → CTA "bắt đầu thiết lập khóa".
   - `ready` (đã có khóa): vẫn vào trạm chat như cũ, kèm link `?preview=1` để xem lại trang giới thiệu.
   - `banned`: copy riêng (middleware đã chặn, đây là lớp phòng thủ thứ hai).
3. Trang giới thiệu phải **tĩnh 100%** (không island, không fetch) để không tốn hydration/JS budget,
   và không bao giờ tự bật popup.

## 2. Quyết định kỹ thuật

- **Không nhồi thêm logic vào `AiChatStation.tsx`** (2.283 dòng, đã gánh 6 invariant E2EE).
  Thay vào đó: quyết định hiển thị ở **server (Astro frontmatter)** — biết `userProfile` và biết user
  đã có khóa hay chưa bằng một truy vấn `select user_id from ai_user_keys`.
- `AiChatStation` **chỉ được mount** khi `gate === "ready"` (hoặc `first-run` + `?start=1` để handoff
  sang modal thiết lập khóa sẵn có). Nhờ vậy popup 401 không còn là trải nghiệm mặc định.
- Nội dung + logic cổng tách thành **module thuần** `src/components/ai/aiIntroData.ts`
  (không React/DOM) → unit test được, vài chỗ dùng lại `PERSONAS` để không nhân đôi dữ liệu persona.
- Trang mới: `src/components/ai/AiIntroLanding.astro` (một file, style scoped), nhận prop `gate`.
- **Không thêm 1 dòng JS nào**: accordion dùng `<details>`, hiệu ứng gõ chữ bằng CSS keyframes,
  mọi animation bọc trong `@media (prefers-reduced-motion: no-preference)`.

## 3. Kiến trúc cổng truy cập

```
request /ai
  ├─ middleware: banned → /banned ; maintenance → 503
  └─ ai.astro (SSR)
       userProfile?  ──không──> gate = signed-out  → AiIntroLanding (CTA đăng nhập)
            │có
       ai_user_keys có row? ──không──> gate = first-run → AiIntroLanding (CTA /ai?start=1)
            │có
       query lỗi (bảng chưa migrate) → coi như ready (không chặn oan)
            │
       gate = ready ─( ?preview=1 )─> AiIntroLanding
                  └─( mặc định )────> trạm chat + 4 dải thông tin cũ (giữ nguyên)
```

`resolveAiGate({ signedIn, hasKey, isBanned })` là hàm thuần; `shouldMountChat(gate, preview)` quyết định
mount. Có test cho toàn bộ ma trận (kể cả nhánh lỗi DB).

## 4. Nội dung trang (lấy cảm hứng /about, không sao chép)

| Section | Nội dung |
|---|---|
| Hero | `CYBER_CAT_AI` hai dòng + kicker "EST. 1995 · 4 PERSONAS · ZERO-KNOWLEDGE", lede, khối CTA theo `gate`, 4 chỉ số (04 persona / 256-bit AES-GCM / 6 tháng lưu / 0 kiến thức admin), cửa sổ BIOS `CAT_AI.BIOS` chạy log khởi động (PBKDF2 250K OK, AES-GCM 256 OK, GEMINI LINK OK, E2EE STORE OK) |
| 01 PERSONAS | 4 thẻ persona (lấy từ `PERSONAS`) + mỗi thẻ 3 câu hỏi mẫu để người mới biết "hỏi gì" |
| 02 QUY TRÌNH | Timeline 3 bước (Đăng nhập Google → Tạo mật khẩu mã hóa → Trò chuyện) trong cửa sổ `CAT_AI_ONBOARD.EXE` |
| 02b HỘI THOẠI MẪU | Cửa sổ `TRANSCRIPT.TXT` mô phỏng 1 lượt hỏi–đáp, chữ "gõ dần" bằng CSS (chỉ khi cho phép chuyển động) |
| 03 BẢO MẬT | 4 lớp: PBKDF2 250k / AES-GCM 256 / zero-knowledge (admin không đọc) / lưu 6 tháng theo Luật 91-2025; khối "AI biết gì · không biết gì" |
| 04 HỎI ĐÁP | 5 `<details>` FAQ (vì sao cần tài khoản, mất mật khẩu thì sao, ai đọc được, có tốn tiền không, AI có thay tư vấn chuyên môn không) |
| CTA cuối | Dải CTA như /about + disclaimer Luật 134/2025/QH15, link `/ai-security`, `/ai-disclosure`, `/terms` |

## 5. Ràng buộc phải giữ (repo gates)

- **Không hex mới trong markup**: chỉ `var(--color-*)` + `rgba()`/`color-mix()`; hex nếu cần chỉ nằm trong `<style>` (checker bỏ block style của `.astro`).
- `prefers-reduced-motion` tắt mọi animation; lớp trang trí `aria-hidden="true"`.
- Template .astro: không generic `<…>` trong expression, không `<!-- -->` trong block JSX.
- Ratchet lint: 0 problem mới. `tsc --noEmit` sạch.
- **CSS budget**: hiện `css_total_bytes = 195.000` (đã dùng 193.231) → trang mới sẽ vượt; phải nới
  budget **có chủ đích** kèm lý do trong commit (đúng tiền lệ ANNOUNCE.FX: nới 4 byte cũng phải ghi lý do).
  JS budget không tăng vì trang không có script.
- Test mới: `tests/unit/aiIntroData.test.ts` (đẩy `test_files_min` lên theo ratchet).

## 6. Thứ tự thực hiện

1. `tailieu/Ke_hoach_trang_gioi_thieu_AI_landing.md` (file này).
2. `src/components/ai/aiIntroData.ts` — dữ liệu + `resolveAiGate`/`shouldMountChat`/`safeAiStart`/`personaBriefs`.
3. `tests/unit/aiIntroData.test.ts` — chạy xanh trước khi đụng UI.
4. `src/components/ai/AiIntroLanding.astro` — markup + scoped CSS.
5. `src/pages/ai.astro` — frontmatter truy vấn khóa + nhánh render; thêm link `?preview=1` ở trạm chat.
6. Verify: `vitest run` (mới) → `astro sync && tsc --noEmit` → `astro build` → `check-ui-policy` →
   `check-budgets` (nới CSS có lý do) → ESLint trên file đã sửa → probe DOM thật (guest + member) trên dev server.

## 7. Rủi ro & cách chặn

- **Truy vấn `ai_user_keys` lỗi** (bảng chưa migrate ở môi trường cũ) → coi như `hasKey = true`,
  không bao giờ chặn oan thành viên cũ. Đã có test.
- **Guest vẫn bấm được nút chat?** Không: trạm chat không được mount, không có input nào để bấm.
- **SEO/robots**: `/ai` vẫn là trang công khai, giờ có nội dung thật — sitemap đã có `/ai`, không đổi.
- **AiChatStation vẫn có overlay 401** cho trường hợp session hết hạn giữa phiên — giữ nguyên (fallback đúng).

## 8. Kết quả triển khai (verify thật)

| Gate | Kết quả |
|---|---|
| `vitest run` | 37 files / **343 tests pass** (thêm 20 test mới cho `aiIntroData`) |
| `astro sync && tsc --noEmit` | sạch, 0 lỗi |
| `astro build` | thành công, `build/client/_astro/ai.BW4UONC9.css` 26.828 B |
| `check-ui-policy` | PASS — 139 hex (giảm so với mốc 142, không thêm hex nào) |
| `check-budgets` | PASS — js 675.189/680.000; css 220.296/226.000 (đã nới có lý do); hydration không đổi (client:idle vẫn 1 do trang chat vẫn dùng) |
| ESLint trên 6 file đã sửa | 0 problem |
| Dev server probe `/ai` (guest) | 200, có `aii-shell`, 4 persona card, 5 `<details>` FAQ, **không** có overlay "YÊU CẦU ĐĂNG NHẬP", **không** mount `AiChatStation` |
| DOM probe 1440px | không tràn ngang (scrollW 1430 ≤ 1440); grid persona 4 cột; terminal 526×417 |
| DOM probe 390px | không tràn ngang; persona 1 cột; 3 bước onboarding 1 cột; CTA cao 44px (đạt touch target) |
| Render 4 cổng | trang tạm `/dev/ai-gates` render đủ `signed-out` (tone vàng, CTA `/login?next=%2Fai`, có handoff), `first-run` (tone xanh, CTA `/ai?start=1`), `ready` (tone lục, CTA `/ai`), `banned` (tone hồng) — trang tạm đã xoá sau khi kiểm |

### Sự cố đã xử lý trong lúc làm

1. **2 suite test cũ đỏ sẵn từ HEAD** (`consent`, `telemetry`) — chứng minh bằng `git stash` rồi chạy lại trên bản HEAD:
   - `consent.test`: Node ≥ 26 khai báo `globalThis.localStorage` là getter trả `undefined` khi không có
     `--localstorage-file`, và getter đó **che** storage của jsdom → `localStorage.clear()` ném lỗi.
     Fix: cài shim `Storage` trong bộ nhớ ở `beforeAll` (không phụ thuộc cờ CLI của CI).
   - `telemetry.test`: `isSampled` cache quyết định trong `sessionStorage`, nên 2 assert liên tiếp trong
     cùng một `it` không độc lập. Fix: xoá cache giữa các assert + thêm test khẳng định hành vi cache.
2. **Jumpbar từng có `is-active` tĩnh** — trang này không có JS để cập nhật theo scroll như `/about`,
   nên highlight cứng là thông tin sai. Đã bỏ, thay bằng `:hover`/`:focus-visible`.
3. **CSS budget vượt** (220.296 > 195.000) — nới lên 226.000 kèm lý do trong `_comment` của
   `artifacts/ui-budgets.json`, không âm thầm.
