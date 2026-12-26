-- =========================================================
-- HỆ THỐNG QUẢN LÝ NHÀ TRỌ BẢY HẠNH - POSTGRESQL SCHEMA
-- Chuẩn tên bảng & cột camelCase tuyệt đối theo quy tắc nhóm
-- =========================================================

DROP TABLE IF EXISTS "SuCo" CASCADE;
DROP TABLE IF EXISTS "ChiTietBaoCao" CASCADE;
DROP TABLE IF EXISTS "BaoCao" CASCADE;
DROP TABLE IF EXISTS "HoaDon" CASCADE;
DROP TABLE IF EXISTS "HopDongThue" CASCADE;
DROP TABLE IF EXISTS "PhongTro" CASCADE;
DROP TABLE IF EXISTS "KhachThue" CASCADE;
DROP TABLE IF EXISTS "ChuTro" CASCADE;
DROP TABLE IF EXISTS "NguoiDung" CASCADE;

-- 1. Bảng NguoiDung
CREATE TABLE "NguoiDung" (
  "maND" VARCHAR(20) PRIMARY KEY,
  "matKhau" VARCHAR(100) NOT NULL,
  "hoTen" VARCHAR(100) NOT NULL,
  "soDienThoai" VARCHAR(20),
  "vaiTro" VARCHAR(20) NOT NULL CHECK ("vaiTro" IN ('Chủ trọ', 'Khách thuê'))
);

-- 2. Bảng ChuTro
CREATE TABLE "ChuTro" (
  "maChuTro" VARCHAR(20) PRIMARY KEY,
  "maND" VARCHAR(20) NOT NULL UNIQUE REFERENCES "NguoiDung"("maND") ON DELETE CASCADE
);

-- 3. Bảng KhachThue
CREATE TABLE "KhachThue" (
  "maKhachThue" VARCHAR(20) PRIMARY KEY,
  "maND" VARCHAR(20) NOT NULL UNIQUE REFERENCES "NguoiDung"("maND") ON DELETE CASCADE,
  "soCCCD" VARCHAR(20),
  "ngaySinh" DATE,
  "diaChi" VARCHAR(255),
  "soNguoiOCung" INTEGER NOT NULL DEFAULT 0 CHECK ("soNguoiOCung" >= 0)
);

-- 4. Bảng PhongTro
CREATE TABLE "PhongTro" (
  "maPhong" VARCHAR(20) PRIMARY KEY,
  "tenPhong" VARCHAR(50) NOT NULL,
  "tang" VARCHAR(30) NOT NULL,
  "giaThue" NUMERIC(14, 0) NOT NULL CHECK ("giaThue" >= 0),
  "trangThai" VARCHAR(20) NOT NULL DEFAULT 'Trống'
    CHECK ("trangThai" IN ('Trống', 'Đã thuê', 'Có sự cố')),
  "maChuTro" VARCHAR(20) NOT NULL REFERENCES "ChuTro"("maChuTro")
);

-- 5. Bảng HopDongThue
CREATE TABLE "HopDongThue" (
  "maHD" VARCHAR(20) PRIMARY KEY,
  "ngayBatDau" DATE NOT NULL,
  "ngayKetThuc" DATE NOT NULL,
  "giaThue" NUMERIC(14, 0) NOT NULL CHECK ("giaThue" >= 0),
  "tienCoc" NUMERIC(14, 0) NOT NULL DEFAULT 0 CHECK ("tienCoc" >= 0),
  "banKyPDF" VARCHAR(255),
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Đang hiệu lực'
    CHECK ("trangThai" IN ('Đang hiệu lực', 'Sắp hết hạn', 'Đã thanh lý')),
  "maKhachThue" VARCHAR(20) NOT NULL REFERENCES "KhachThue"("maKhachThue"),
  "maPhong" VARCHAR(20) NOT NULL REFERENCES "PhongTro"("maPhong"),
  CHECK ("ngayKetThuc" > "ngayBatDau")
);

-- 6. Bảng HoaDon
CREATE TABLE "HoaDon" (
  "maHoaDon" VARCHAR(20) PRIMARY KEY,
  "kyHoaDon" VARCHAR(20) NOT NULL,
  "dienCu" INTEGER NOT NULL DEFAULT 0 CHECK ("dienCu" >= 0),
  "dienMoi" INTEGER NOT NULL DEFAULT 0 CHECK ("dienMoi" >= "dienCu"),
  "nuocCu" INTEGER NOT NULL DEFAULT 0 CHECK ("nuocCu" >= 0),
  "nuocMoi" INTEGER NOT NULL DEFAULT 0 CHECK ("nuocMoi" >= "nuocCu"),
  "phiDichVu" NUMERIC(14, 0) NOT NULL DEFAULT 0 CHECK ("phiDichVu" >= 0),
  "khoanKhac" NUMERIC(14, 0) NOT NULL DEFAULT 0 CHECK ("khoanKhac" >= 0),
  "tongHoaDon" NUMERIC(14, 0) NOT NULL DEFAULT 0 CHECK ("tongHoaDon" >= 0),
  "hinhThucTT" VARCHAR(30)
    CHECK ("hinhThucTT" IS NULL OR "hinhThucTT" IN ('Tiền mặt', 'Chuyển khoản')),
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Chưa thanh toán'
    CHECK ("trangThai" IN ('Chưa thanh toán', 'Đã thanh toán', 'Còn nợ')),
  "maHD" VARCHAR(20) NOT NULL REFERENCES "HopDongThue"("maHD")
);

-- 7. Bảng BaoCao
CREATE TABLE "BaoCao" (
  "maBaoCao" VARCHAR(20) PRIMARY KEY,
  "kyBaoCao" VARCHAR(20) NOT NULL UNIQUE,
  "doanhThuThang" NUMERIC(14, 0) NOT NULL DEFAULT 0,
  "daThuThangNay" NUMERIC(14, 0) NOT NULL DEFAULT 0,
  "tongTienNo" NUMERIC(14, 0) NOT NULL DEFAULT 0,
  "chiPhiSuaSuCo" NUMERIC(14, 0) NOT NULL DEFAULT 0,
  "maChuTro" VARCHAR(20) NOT NULL REFERENCES "ChuTro"("maChuTro")
);

-- 8. Bảng ChiTietBaoCao
CREATE TABLE "ChiTietBaoCao" (
  "maBaoCao" VARCHAR(20) NOT NULL REFERENCES "BaoCao"("maBaoCao") ON DELETE CASCADE,
  "maHoaDon" VARCHAR(20) NOT NULL REFERENCES "HoaDon"("maHoaDon") ON DELETE CASCADE,
  "ghiChu" VARCHAR(255),
  PRIMARY KEY ("maBaoCao", "maHoaDon")
);

-- 9. Bảng SuCo
CREATE TABLE "SuCo" (
  "maSuCo" VARCHAR(20) PRIMARY KEY,
  "moTa" TEXT NOT NULL,
  "ngayBao" DATE NOT NULL DEFAULT CURRENT_DATE,
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Chờ xử lý'
    CHECK ("trangThai" IN ('Chờ xử lý', 'Đang xử lý', 'Hoàn thành')),
  "chiPhiSuaChua" NUMERIC(14, 0) NOT NULL DEFAULT 0 CHECK ("chiPhiSuaChua" >= 0),
  "maPhong" VARCHAR(20) NOT NULL REFERENCES "PhongTro"("maPhong"),
  "maKhachThue" VARCHAR(20) NOT NULL REFERENCES "KhachThue"("maKhachThue")
);

-- =========================================================
-- DỮ LIỆU MẪU NHÀ TRỌ BẢY HẠNH (25 PHÒNG)
-- =========================================================

INSERT INTO "NguoiDung" ("maND", "matKhau", "hoTen", "soDienThoai", "vaiTro") VALUES
  ('CT001', '123456', 'Chủ trọ (Bảy Hạnh)', '0909123456', 'Chủ trọ'),
  ('KH001', '123456', 'Nguyễn Văn Minh', '0912345678', 'Khách thuê'),
  ('KH002', '123456', 'Trần Thị Lan', '0913456789', 'Khách thuê'),
  ('KH003', '123456', 'Lê Hoàng Nam', '0914567890', 'Khách thuê'),
  ('KH004', '123456', 'Phạm Thu Hà', '0915678901', 'Khách thuê'),
  ('KH005', '123456', 'Võ Minh Tuấn', '0916789012', 'Khách thuê');

INSERT INTO "ChuTro" ("maChuTro", "maND") VALUES
  ('CT001', 'CT001');

INSERT INTO "KhachThue" ("maKhachThue", "maND", "soCCCD", "ngaySinh", "diaChi", "soNguoiOCung") VALUES
  ('KH001', 'KH001', '079201001234', '2001-05-12', 'Quận 5, TP.HCM', 1),
  ('KH002', 'KH002', '079202002345', '2002-08-20', 'Long An', 0),
  ('KH003', 'KH003', '079200003456', '2000-11-03', 'Tiền Giang', 1),
  ('KH004', 'KH004', '079203004567', '2003-02-14', 'Đồng Nai', 0),
  ('KH005', 'KH005', '079201005678', '2001-09-25', 'Bến Tre', 2);

-- 25 phòng: 18 Đã thuê | 5 Trống | 2 Có sự cố
INSERT INTO "PhongTro" ("maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro") VALUES
  ('P101', 'Phòng 101', 'Tầng 1', 2500000, 'Đã thuê', 'CT001'),
  ('P102', 'Phòng 102', 'Tầng 1', 2500000, 'Trống', 'CT001'),
  ('P103', 'Phòng 103', 'Tầng 1', 2700000, 'Có sự cố', 'CT001'),
  ('P104', 'Phòng 104', 'Tầng 1', 2500000, 'Đã thuê', 'CT001'),
  ('P105', 'Phòng 105', 'Tầng 1', 2600000, 'Đã thuê', 'CT001'),
  ('P106', 'Phòng 106', 'Tầng 1', 2600000, 'Đã thuê', 'CT001'),
  ('P107', 'Phòng 107', 'Tầng 1', 2700000, 'Đã thuê', 'CT001'),
  ('P108', 'Phòng 108', 'Tầng 1', 2700000, 'Trống', 'CT001'),
  ('P201', 'Phòng 201', 'Tầng 2', 2800000, 'Đã thuê', 'CT001'),
  ('P202', 'Phòng 202', 'Tầng 2', 2800000, 'Trống', 'CT001'),
  ('P203', 'Phòng 203', 'Tầng 2', 2800000, 'Đã thuê', 'CT001'),
  ('P204', 'Phòng 204', 'Tầng 2', 2800000, 'Đã thuê', 'CT001'),
  ('P205', 'Phòng 205', 'Tầng 2', 2800000, 'Đã thuê', 'CT001'),
  ('P206', 'Phòng 206', 'Tầng 2', 2900000, 'Đã thuê', 'CT001'),
  ('P207', 'Phòng 207', 'Tầng 2', 2900000, 'Có sự cố', 'CT001'),
  ('P208', 'Phòng 208', 'Tầng 2', 2900000, 'Đã thuê', 'CT001'),
  ('P209', 'Phòng 209', 'Tầng 2', 2900000, 'Trống', 'CT001'),
  ('P301', 'Phòng 301', 'Tầng 3', 3000000, 'Đã thuê', 'CT001'),
  ('P302', 'Phòng 302', 'Tầng 3', 3000000, 'Trống', 'CT001'),
  ('P303', 'Phòng 303', 'Tầng 3', 3000000, 'Đã thuê', 'CT001'),
  ('P304', 'Phòng 304', 'Tầng 3', 3000000, 'Đã thuê', 'CT001'),
  ('P305', 'Phòng 305', 'Tầng 3', 3100000, 'Đã thuê', 'CT001'),
  ('P306', 'Phòng 306', 'Tầng 3', 3100000, 'Đã thuê', 'CT001'),
  ('P307', 'Phòng 307', 'Tầng 3', 3200000, 'Đã thuê', 'CT001'),
  ('P308', 'Phòng 308', 'Tầng 3', 3200000, 'Đã thuê', 'CT001');

INSERT INTO "HopDongThue" ("maHD", "ngayBatDau", "ngayKetThuc", "giaThue", "tienCoc", "banKyPDF", "trangThai", "maKhachThue", "maPhong") VALUES
  ('HD001', '2026-07-01', '2027-06-30', 2500000, 2500000, 'hopdong_P101_KH001.pdf', 'Đang hiệu lực', 'KH001', 'P101'),
  ('HD002', '2026-01-15', '2027-01-15', 2800000, 2800000, 'hopdong_P201_KH002.pdf', 'Sắp hết hạn', 'KH002', 'P201'),
  ('HD003', '2026-03-01', '2027-03-01', 2800000, 2800000, 'hopdong_P203_KH003.pdf', 'Đang hiệu lực', 'KH003', 'P203'),
  ('HD004', '2026-05-01', '2027-05-01', 3000000, 3000000, 'hopdong_P301_KH004.pdf', 'Đang hiệu lực', 'KH004', 'P301'),
  ('HD005', '2025-06-01', '2026-06-01', 2500000, 2500000, 'hopdong_P102_KH005.pdf', 'Đã thanh lý', 'KH005', 'P102');

-- Hóa đơn mẫu khớp ảnh MHThanhToanHoaDon (KH001: 12/2026 Chưa TT, 11/2026 Còn nợ, 10/2026 Đã TT)
INSERT INTO "HoaDon" ("maHoaDon", "kyHoaDon", "dienCu", "dienMoi", "nuocCu", "nuocMoi", "phiDichVu", "khoanKhac", "tongHoaDon", "hinhThucTT", "trangThai", "maHD") VALUES
  ('HDN261201', '2026-12', 980, 1020, 120, 128, 100000, 0, 2860000, NULL, 'Chưa thanh toán', 'HD001'),
  ('HDN261101', '2026-11', 940, 980, 115, 120, 100000, 0, 2715000, NULL, 'Còn nợ', 'HD001'),
  ('HDN261001', '2026-10', 905, 940, 110, 115, 100000, 0, 2697500, 'Chuyển khoản', 'Đã thanh toán', 'HD001'),
  ('HDN261202', '2026-12', 500, 560, 80, 86, 100000, 0, 3200000, 'Chuyển khoản', 'Đã thanh toán', 'HD002'),
  ('HDN261203', '2026-12', 410, 455, 60, 65, 100000, 50000, 3182500, 'Tiền mặt', 'Đã thanh toán', 'HD003'),
  ('HDN261204', '2026-12', 300, 350, 45, 50, 100000, 0, 3350000, NULL, 'Chưa thanh toán', 'HD004');

INSERT INTO "BaoCao" ("maBaoCao", "kyBaoCao", "doanhThuThang", "daThuThangNay", "tongTienNo", "chiPhiSuaSuCo", "maChuTro") VALUES
  ('BC2612', '2026-12', 12592500, 6382500, 6210000, 450000, 'CT001'),
  ('BC2611', '2026-11', 2715000, 0, 2715000, 200000, 'CT001'),
  ('BC2610', '2026-10', 2697500, 2697500, 0, 150000, 'CT001');

INSERT INTO "ChiTietBaoCao" ("maBaoCao", "maHoaDon", "ghiChu") VALUES
  ('BC2612', 'HDN261201', 'Chưa thanh toán'),
  ('BC2612', 'HDN261202', 'Đã thu chuyển khoản'),
  ('BC2612', 'HDN261203', 'Đã thu tiền mặt'),
  ('BC2612', 'HDN261204', 'Chưa thanh toán'),
  ('BC2611', 'HDN261101', 'Còn nợ kỳ trước'),
  ('BC2610', 'HDN261001', 'Hoàn tất');

INSERT INTO "SuCo" ("maSuCo", "moTa", "ngayBao", "trangThai", "chiPhiSuaChua", "maPhong", "maKhachThue") VALUES
  ('SC001', 'Máy lạnh phòng 103 chảy nước và kém lạnh', '2026-12-20', 'Đang xử lý', 300000, 'P103', 'KH001'),
  ('SC002', 'Vòi nước bồn rửa mặt bị rỉ nước nhẹ', '2026-12-22', 'Chờ xử lý', 0, 'P101', 'KH001'),
  ('SC003', 'Bóng đèn hành lang tầng 2 bị cháy', '2026-12-10', 'Hoàn thành', 150000, 'P207', 'KH002');
