# Hệ thống Quản lý Nhà trọ Bảy Hạnh

Ứng dụng web quản lý nhà trọ theo kiến trúc **3 tầng (UI – Business – Data)** sử dụng **HTML/CSS + JavaScript (Node.js/Express) + PostgreSQL**.

## 1. Cấu trúc thư mục

```text
NhaTroBayHanh/
├── database/                         # Script tạo bảng & dữ liệu mẫu PostgreSQL
│   └── schema.sql
├── ui/                               # Tầng 1: Giao diện (HTML + CSS)
│   ├── css/
│   │   └── style.css                 # CSS dùng chung cho tất cả màn hình
│   ├── MHDangNhap.html               # Đăng nhập Chủ trọ / Khách thuê
│   ├── MHDanhMucPhongTro.html        # [Chủ trọ] Danh mục phòng trọ
│   ├── MHHopDongThue.html            # [Chủ trọ] Lập & thanh lý hợp đồng thuê
│   ├── MHBaoCaoDoanhThuCongNo.html   # [Chủ trọ] Thống kê doanh thu & công nợ
│   ├── MHPhongVaHopDong.html         # [Khách thuê] Tra cứu phòng & hợp đồng
│   └── MHThanhToanHoaDon.html        # [Khách thuê] Thanh toán hóa đơn
├── business/                         # Tầng 2: Nghiệp vụ (mỗi lớp 1 file)
│   ├── PhongTro.js
│   ├── KhachThue.js
│   ├── ChuTro.js
│   ├── HopDongThue.js
│   ├── HoaDon.js
│   └── BaoCao.js
├── data/                             # Tầng 3: Truy cập dữ liệu (mỗi lớp DB 1 file)
│   ├── db.js
│   ├── PhongTroDB.js
│   ├── KhachThueDB.js
│   ├── HopDongThueDB.js
│   ├── HoaDonDB.js
│   └── BaoCaoDB.js
├── server.js                         # Điểm khởi chạy & routing nối UI ↔ Business
└── README.md
```

## 2. Hướng dẫn cài đặt & chạy nhanh

### Bước 1: Tạo cơ sở dữ liệu PostgreSQL và nạp dữ liệu mẫu

```bash
psql -U postgres -d nhatro_bayhanh -f database/schema.sql
```

### Bước 2: Cài đặt thư viện Node.js

```bash
npm install
```

### Bước 3: Khởi chạy ứng dụng

```bash
node server.js
```

Mở trình duyệt và truy cập: `http://localhost:3000` (server tự chuyển sang `http://localhost:3000/ui/MHDangNhap.html`).

> Lưu ý: nếu PostgreSQL của bạn dùng mật khẩu khác `postgres`, hãy đặt biến môi trường trước khi chạy:
> `set DB_PASSWORD=mat_khau_cua_ban` (Windows) hoặc `export DB_PASSWORD=mat_khau_cua_ban` (Linux/macOS).
> Có thể đặt thêm `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `PORT`.

## 3. Tài khoản mẫu

| Vai trò | Mã đăng nhập (`maND`) | Ghi chú |
| :--- | :--- | :--- |
| **Chủ trọ** | `CT001` | Truy cập Quản lý phòng trọ, Hợp đồng thuê, Báo cáo doanh thu & công nợ |
| **Khách thuê** | `KH001` | Truy cập Tra cứu phòng & hợp đồng, Thanh toán hóa đơn |

## 4. Quy chuẩn tích hợp 3 tầng

- Dữ liệu DB ↔ API ↔ UI sử dụng **camelCase tuyệt đối**.
- Mọi hàm bất đồng bộ tầng `business/` và API trả về thống nhất: `{ ok: boolean, data: any, error: string | null }`.
- Tiền tệ lưu/tính bằng kiểu số (`Number` / `NUMERIC`), chỉ định dạng `vi-VN` ở tầng `ui/`.
