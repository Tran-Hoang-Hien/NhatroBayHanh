CREATE TABLE IF NOT EXISTS "NguoiDung" (
  "maND" VARCHAR(20) PRIMARY KEY,
  "matKhau" VARCHAR(100) NOT NULL,
  "hoTen" VARCHAR(100) NOT NULL,
  "vaiTro" VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS "ChuTro" (
  "maChuTro" VARCHAR(20) PRIMARY KEY,
  "maND" VARCHAR(20) NOT NULL UNIQUE REFERENCES "NguoiDung"("maND"),
  "soDienThoai" VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS "KhachThue" (
  "maKhachThue" VARCHAR(20) PRIMARY KEY,
  "maND" VARCHAR(20) NOT NULL UNIQUE REFERENCES "NguoiDung"("maND"),
  "soDienThoai" VARCHAR(20),
  "diaChi" VARCHAR(255),
  "soNguoiOCung" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "PhongTro" (
  "maPhong" VARCHAR(20) PRIMARY KEY,
  "tenPhong" VARCHAR(50) NOT NULL,
  "tang" VARCHAR(30) NOT NULL,
  "giaThue" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Trống',
  "maChuTro" VARCHAR(20) NOT NULL REFERENCES "ChuTro"("maChuTro")
);

CREATE TABLE IF NOT EXISTS "HopDongThue" (
  "maHD" VARCHAR(20) PRIMARY KEY,
  "ngayBatDau" DATE NOT NULL,
  "ngayKetThuc" DATE NOT NULL,
  "giaThue" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "tienCoc" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "banKyPDF" TEXT,
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Đang hiệu lực',
  "maKhachThue" VARCHAR(20) NOT NULL REFERENCES "KhachThue"("maKhachThue"),
  "maPhong" VARCHAR(20) NOT NULL REFERENCES "PhongTro"("maPhong")
);

CREATE TABLE IF NOT EXISTS "HoaDon" (
  "maHoaDon" VARCHAR(20) PRIMARY KEY,
  "kyHoaDon" VARCHAR(20) NOT NULL,
  "dienCu" INTEGER NOT NULL DEFAULT 0,
  "dienMoi" INTEGER NOT NULL DEFAULT 0,
  "nuocCu" INTEGER NOT NULL DEFAULT 0,
  "nuocMoi" INTEGER NOT NULL DEFAULT 0,
  "phiDichVu" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "khoanKhac" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "tongHoaDon" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "hinhThucTT" VARCHAR(30),
  "trangThai" VARCHAR(30) NOT NULL DEFAULT 'Chưa thanh toán',
  "maHD" VARCHAR(20) NOT NULL REFERENCES "HopDongThue"("maHD")
);

CREATE TABLE IF NOT EXISTS "BaoCao" (
  "maBaoCao" VARCHAR(20) PRIMARY KEY,
  "kyBaoCao" VARCHAR(20) NOT NULL UNIQUE,
  "doanhThuThang" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "daThuThangNay" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "tongTienNo" NUMERIC(12, 0) NOT NULL DEFAULT 0,
  "chiPhiSuaSuCo" NUMERIC(12, 0) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "ChiTietBaoCao" (
  "maBaoCao" VARCHAR(20) NOT NULL REFERENCES "BaoCao"("maBaoCao"),
  "maHoaDon" VARCHAR(20) NOT NULL REFERENCES "HoaDon"("maHoaDon"),
  PRIMARY KEY ("maBaoCao", "maHoaDon")
);

-- Du lieu mau
INSERT INTO "NguoiDung" ("maND", "matKhau", "hoTen", "vaiTro") VALUES
  ('CT001', '123456', 'Bay Hanh', 'ChuTro'),
  ('KH001', '123456', 'Nguyen Van Minh', 'KhachThue')
ON CONFLICT ("maND") DO NOTHING;

INSERT INTO "ChuTro" ("maChuTro", "maND", "soDienThoai") VALUES
  ('CT001', 'CT001', '0901000001')
ON CONFLICT ("maChuTro") DO NOTHING;

INSERT INTO "KhachThue" ("maKhachThue", "maND", "soDienThoai", "diaChi", "soNguoiOCung") VALUES
  ('KH001', 'KH001', '0901234567', '123 Le Loi, Ben Tre', 1)
ON CONFLICT ("maKhachThue") DO NOTHING;

INSERT INTO "PhongTro" ("maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro") VALUES
  ('P101', 'Phong 101', 'Tang 1', 2500000, 'Đã thuê', 'CT001'),
  ('P102', 'Phong 102', 'Tang 1', 2500000, 'Trống', 'CT001'),
  ('P103', 'Phong 103', 'Tang 1', 2700000, 'Có sự cố', 'CT001')
ON CONFLICT ("maPhong") DO NOTHING;
