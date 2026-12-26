## Variant: B — OASIS DESKTOP (vỏ hệ điều hành, đắm chìm)

### Design stance
Cả trang là một desktop: wallpaper hoàng hôn, icon ứng dụng, một cửa sổ đang mở, taskbar + Start.
Mỗi khu vực hiện có của site (Triển Lãm, Journal, Mèo Vàng AI, Arcade, Gửi tranh, Control Panel) là một "app".

### Key choices
- Layout: desktop full-viewport; cửa sổ ở giữa (giới hạn chiều cao để không đè taskbar, thân cửa sổ cuộn).
- Wallpaper: gradient hoàng hôn + mặt trời kẻ sọc + lưới phối cảnh bằng CSS, không ảnh.
- Interaction: click icon mở app; menu Start; kéo cửa sổ bằng Pointer Events hoặc phím mũi tên trên tiêu đề.
- System tray: CRT, mức FX, đèn mạng, đồng hồ.

### Trade-offs
- Strong at: bản sắc, cảm giác "một hệ điều hành"; hợp với wm95/taskbar đã có từ v5.
- Weak at: diện tích cho nội dung; mobile (ẩn dụ desktop không đứng được trên 390px); hiệu năng nếu lạm dụng.

### Best for
Lớp vỏ chung (taskbar, cửa sổ, khay hệ thống, thông báo) — không phải cho mọi trang nội dung.
