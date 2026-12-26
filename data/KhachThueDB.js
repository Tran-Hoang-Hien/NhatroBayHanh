const { chaySQL } = require('./db');

function chuanHoaKhachThue(row) {
  if (!row) return null;
  return {
    maKhachThue: row.maKhachThue ?? row.makhachthue ?? null,
    maND: row.maND ?? row.mand ?? null,
    hoTen: row.hoTen ?? row.hoten ?? '',
    soDienThoai: row.soDienThoai ?? row.sodienthoai ?? '',
    soCCCD: row.soCCCD ?? row.socccd ?? '',
    ngaySinh: row.ngaySinh ?? row.ngaysinh ?? null,
    diaChi: row.diaChi ?? row.diachi ?? '',
    soNguoiOCung: Number(row.soNguoiOCung ?? row.songuoiocung ?? 0),
    maPhong: row.maPhong ?? row.maphong ?? null
  };
}

class KhachThueDB {
  static async xacThucDangNhap(maND, matKhau, vaiTro) {
    const sql = `
      SELECT
        nd."maND",
        nd."hoTen",
        nd."soDienThoai",
        nd."vaiTro",
        hd."maPhong"
      FROM "NguoiDung" nd
      LEFT JOIN "KhachThue" kt ON nd."maND" = kt."maND"
      LEFT JOIN "HopDongThue" hd
        ON kt."maKhachThue" = hd."maKhachThue"
        AND hd."trangThai" IN ('Đang hiệu lực', 'Sắp hết hạn')
      WHERE nd."maND" = $1
        AND nd."matKhau" = $2
        AND ($3::text IS NULL OR $3::text = '' OR nd."vaiTro" = $3)
      LIMIT 1
    `;
    const rows = await chaySQL(sql, [maND, matKhau, vaiTro || null]);
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      maND: r.maND ?? r.mand,
      hoTen: r.hoTen ?? r.hoten,
      vaiTro: r.vaiTro ?? r.vaitro,
      maPhong: r.maPhong ?? r.maphong ?? null
    };
  }

  static async docKhachThue(maND) {
    const sql = `
      SELECT
        kt."maKhachThue",
        kt."maND",
        nd."hoTen",
        nd."soDienThoai",
        kt."soCCCD",
        kt."ngaySinh",
        kt."diaChi",
        kt."soNguoiOCung",
        hd."maPhong"
      FROM "KhachThue" kt
      INNER JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      LEFT JOIN "HopDongThue" hd
        ON kt."maKhachThue" = hd."maKhachThue"
        AND hd."trangThai" IN ('Đang hiệu lực', 'Sắp hết hạn')
      WHERE kt."maND" = $1 OR kt."maKhachThue" = $1
      LIMIT 1
    `;
    const rows = await chaySQL(sql, [maND]);
    return rows.length > 0 ? chuanHoaKhachThue(rows[0]) : null;
  }

  static async docDanhSachKhachThue() {
    const sql = `
      SELECT
        kt."maKhachThue",
        kt."maND",
        nd."hoTen",
        nd."soDienThoai",
        kt."soCCCD",
        kt."ngaySinh",
        kt."diaChi",
        kt."soNguoiOCung"
      FROM "KhachThue" kt
      INNER JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      ORDER BY kt."maKhachThue" ASC
    `;
    const rows = await chaySQL(sql, []);
    return rows.map(chuanHoaKhachThue);
  }
}

module.exports = KhachThueDB;
