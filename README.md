# Giáo Viên Đổi Mới — Project Offline Độc Lập

Project riêng tách biệt khỏi `English game`, chuyển đổi bộ **27 công cụ & trò chơi dạy học** từ `giaoviendoimoi.com` sang dạng **100% Offline, mã nguồn mở cục bộ dễ chỉnh sửa**.

## Cấu trúc thư mục
- `index.html` — Trang chính (click đúp mở trực tiếp bằng `file://`, không cần server hay build).
- `styles/main.css` — Giao diện lưới 4 cột, modal và các thành phần UI.
- `data/tools.js` — Danh sách 27 công cụ (`window.GVDM.TOOLS`) để dễ dàng thêm/bớt/sửa tên và mô tả.
- `scripts/engines.js` — Các engine chạy offline (Vòng quay, Đồng hồ, Rồng ngủ đo độ ồn Micro, Dò mìn, Flashcard, Sơ đồ tư duy, Nhúng HTML tự tạo, Trắc nghiệm).
- `scripts/app.js` — Tìm kiếm tiếng Việt không dấu, lọc danh mục và điều khiển modal.

## Cách chỉnh sửa & mở
1. Sửa trực tiếp bất kỳ file nào trong `data/`, `scripts/`, `styles/`, sau đó nhấn **F5** trên trình duyệt để xem thay đổi ngay lập tức.
2. Mở bằng cách **click đúp** vào `index.html` (hoặc chạy `python -m http.server 8080` nếu dùng các tính năng cần quyền Micro/Camera như *Rồng ngủ*).
