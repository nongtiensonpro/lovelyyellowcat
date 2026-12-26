## Variant: C — NEON TERMINAL (dày đặc, công cụ trước)

### Design stance
Giao diện như một bảng điều khiển CRT nhiều pane; mọi việc bắt đầu từ thanh lệnh/tìm kiếm.

### Key choices
- Layout: lưới 12 cột, 6 pane (triển lãm, journal, sys monitor, arcade, CAT_AI, phím tắt), status bar.
- Typography: chỉ dùng mono 13px; màu phốt-pho cho trạng thái.
- Interaction: `/` focus thanh lệnh; gợi ý lọc; ↑/↓ + Enter; bật/tắt CRT.

### Trade-offs
- Strong at: quét nhanh, phím tắt, người dùng quen; rất hợp command palette `Ctrl+K` sẵn có.
- Weak at: đọc dài, người mới; tương phản neon trên đen cần kiểm tra.

### Best for
Chế độ xem tùy chọn "DENSE" cho thành viên trung thành và cho khu admin (Control Panel).
