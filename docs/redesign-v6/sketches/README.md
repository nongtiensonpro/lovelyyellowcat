# Sketch v6 — ba hướng thiết kế cho đợt đại nâng cấp giao diện

> Sketch dùng để **so sánh hướng đi**, không phải code sản phẩm. Mỗi thư mục là một file HTML tự chứa,
> không phụ thuộc mạng, mở trực tiếp bằng trình duyệt: `start docs/redesign-v6/sketches/00X-.../index.html`.
> Ảnh "tác phẩm" trong sketch là CSS vẽ tay (mặt trời kẻ sọc + lưới phối cảnh) — không tải ảnh ngoài.
>
> Nguồn: `tailieu/Ke_hoach_dai_nang_cap_Giao_dien_v6_*.md` §2 (Tầm nhìn).

| # | Hướng | Stance | Mở |
|---|---|---|---|
| A | `001-catalog96-editorial` | **Nội dung trước** — tạp chí in trên giấy catalog 1996, chrome OS chỉ còn một thanh hệ thống | [index.html](001-catalog96-editorial/index.html) |
| B | `002-oasis-desktop-shell` | **Đắm chìm trước** — cả trang là một desktop: wallpaper hoàng hôn, icon ứng dụng, cửa sổ, taskbar | [index.html](002-oasis-desktop-shell/index.html) |
| C | `003-neon-terminal` | **Công cụ trước** — bảng điều khiển CRT dày đặc, lệnh/tìm kiếm là trung tâm | [index.html](003-neon-terminal/index.html) |

## So sánh

| Chiều | A — CATALOG.96 | B — OASIS DESKTOP | C — NEON TERMINAL |
|---|---|---|---|
| Mật độ | Thấp–trung, nhiều khoảng trắng | Trung | Cao |
| Hierarchy | Tiêu đề → tác phẩm tuần → tường tranh → journal | Desktop → cửa sổ đang mở → taskbar | Thanh lệnh → 6 pane |
| Màu chủ đạo | Giấy + mực, neon chỉ dùng làm điểm nhấn | Vũ trụ + neon hoàng hôn (đúng brand hiện tại) | Đen + neon phốt-pho |
| Chrome OS | Tối thiểu (1 thanh, 1 khung cửa sổ) | Tối đa (icon, menu Start, khay hệ thống) | Trung (khung pane, status bar) |
| Đọc bài / xem tranh | Tốt nhất | Trung — cửa sổ hạn chế diện tích | Trung — tốt cho quét, kém cho chiêm ngưỡng |
| Mobile | Dễ nhất (bố cục dọc tự nhiên) | Khó nhất — ẩn dụ desktop không đứng được trên 390px | Trung |
| Hiệu năng | Nhẹ nhất (không canvas, ít JS) | Nặng nhất (nhiều lớp, cửa sổ) | Trung |
| Rủi ro | Bớt "vui", dễ thành tạp chí thông thường | Người dùng phải "chơi game" mới đọc được nội dung | Khó đọc với người mới |
| Mặc định (desktop) | ●  | ● |  |

**Nhận xét:** A và B không loại trừ nhau. A là **mặt nội dung** (trang chủ, bài viết, trang nghệ sĩ),
B là **lớp vỏ** (taskbar, cửa sổ, khay hệ thống) và C là **một chế độ xem** cho người dùng hay lướt nhanh.
Hướng đề xuất cho v6: *A cho bố cục nội dung + B cho vỏ hệ thống, thu gọn và im hơn v5; C thành chế độ
"DENSE" tùy chọn.* Xem phần "Hướng khuyến nghị" trong kế hoạch chính.

## Tương tác có trong mỗi sketch

- A: tab lọc tường tranh, nút yêu thích, chuyển CATALOG ↔ ACCESS (chữ to, tương phản cao, bỏ hover-transform).
- B: click icon mở ứng dụng (6 app), menu Start, kéo cửa sổ bằng tiêu đề **hoặc** di chuyển bằng phím mũi tên
  (thay thế cho thao tác kéo theo WCAG 2.2), đóng bằng Alt+F4, bật/tắt lớp CRT.
- C: gõ `/` để vào thanh lệnh, gợi ý lọc theo từ khóa, điều hướng bằng phím mũi tên + Enter, bật/tắt CRT.
