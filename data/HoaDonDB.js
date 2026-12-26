const { chaySQL } = require('./db');

function chuanHoaHoaDon(row) {
  if (!row) return null;
  return {
    maHoaDon: row.maHoaDon ?? row.mahoadon ?? null,
    kyHoaDon: row.kyHoaDon ?? row.kyhoadon ?? '',
    dienCu: Number(row.dienCu ?? row.diencu ?? 0),
    dienMoi: Number(row.dienMoi ?? row.dienmoi ?? 0),
    nuocCu: Number(row.nuocCu ?? row.nuoccu ?? 0),
    nuocMoi: Number(row.nuocMoi ?? row.nuocmoi ?? 0),
    phiDichVu: Number(row.phiDichVu ?? row.phidichvu ?? 0),
    khoanKhac: Number(row.khoanKhac ?? row.khoankhac ?? 0),
    tongHoaDon: Number(row.tongHoaDon ?? row.tonghoadon ?? 0),
    hinhThucTT: row.hinhThucTT ?? row.hinhthuctt ?? null,
    trangThai: row.trangThai ?? row.trangthai ?? 'Chưa thanh toán',
    maHD: row.maHD ?? row.mahd ?? null,
    maPhong: row.maPhong ?? row.maphong ?? null,
    tenPhong: row.tenPhong ?? row.tenphong ?? null,
    giaThue: row.giaThue !== undefined || row.giathue !== undefined
      ? Number(row.giaThue ?? row.giathue ?? 0)
      : undefined,
    maKhachThue: row.maKhachThue ?? row.makhachthue ?? null,
    maND: row.maND ?? row.mand ?? null,
    hoTen: row.hoTen ?? row.hoten ?? null
  };
}

const SELECT_HOADON_JOIN = `
  SELECT
    h."maHoaDon",
    h."kyHoaDon",
    h."dienCu",
    h."dienMoi",
    h."nuocCu",
    h."nuocMoi",
    h."phiDichVu",
    h."khoanKhac",
    h."tongHoaDon",
    h."hinhThucTT",
    h."trangThai",
    h."maHD",
    hd."maPhong",
    hd."maKhachThue",
    hd."giaThue",
    p."tenPhong",
    kt."maND",
    nd."hoTen"
  FROM "HoaDon" h
  LEFT JOIN "HopDongThue" hd ON h."maHD" = hd."maHD"
  LEFT JOIN "PhongTro" p ON hd."maPhong" = p."maPhong"
  LEFT JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
  LEFT JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
`;

class HoaDonDB {
  static async docHoaDon(maHoaDon) {
    const sql = `${SELECT_HOADON_JOIN} WHERE h."maHoaDon" = $1`;
    const rows = await chaySQL(sql, [maHoaDon]);
    return rows.length > 0 ? chuanHoaHoaDon(rows[0]) : null;
  }

  static async docHoaDonTheoKhach(maND) {
    const sql = `
      ${SELECT_HOADON_JOIN}
      WHERE kt."maND" = $1 OR hd."maKhachThue" = $1
      ORDER BY h."kyHoaDon" DESC, h."maHoaDon" DESC
    `;
    const rows = await chaySQL(sql, [maND]);
    return rows.map(chuanHoaHoaDon);
  }

  static async docHoaDonTheoKy(kyHoaDon) {
    if (!kyHoaDon) {
      const sql = `${SELECT_HOADON_JOIN} ORDER BY h."kyHoaDon" DESC, h."maHoaDon" DESC`;
      const rows = await chaySQL(sql, []);
      return rows.map(chuanHoaHoaDon);
    }
    const sql = `
      ${SELECT_HOADON_JOIN}
      WHERE h."kyHoaDon" = $1
      ORDER BY p."tenPhong" ASC, h."maHoaDon" ASC
    `;
    const rows = await chaySQL(sql, [kyHoaDon]);
    return rows.map(chuanHoaHoaDon);
  }

  static async docHoaDonTheoHD(maHD) {
    const sql = `
      ${SELECT_HOADON_JOIN}
      WHERE h."maHD" = $1
      ORDER BY h."kyHoaDon" DESC, h."maHoaDon" DESC
    `;
    const rows = await chaySQL(sql, [maHD]);
    return rows.map(chuanHoaHoaDon);
  }

  static async docDanhSachHoaDon(boLoc = {}) {
    const dieuKien = [];
    const params = [];

    if (boLoc.kyHoaDon) {
      params.push(boLoc.kyHoaDon);
      dieuKien.push(`h."kyHoaDon" = $${params.length}`);
    }
    if (boLoc.maND) {
      params.push(boLoc.maND);
      dieuKien.push(`(kt."maND" = $${params.length} OR hd."maKhachThue" = $${params.length})`);
    }
    if (boLoc.trangThai) {
      params.push(boLoc.trangThai);
      dieuKien.push(`h."trangThai" = $${params.length}`);
    }

    const where = dieuKien.length > 0 ? `WHERE ${dieuKien.join(' AND ')}` : '';
    const sql = `${SELECT_HOADON_JOIN} ${where} ORDER BY h."kyHoaDon" DESC, h."maHoaDon" DESC`;
    const rows = await chaySQL(sql, params);
    return rows.map(chuanHoaHoaDon);
  }

  static async docGiaPhongTheoHD(maHD) {
    const sql = `
      SELECT COALESCE(hd."giaThue", p."giaThue", 0) AS "giaThue"
      FROM "HopDongThue" hd
      LEFT JOIN "PhongTro" p ON hd."maPhong" = p."maPhong"
      WHERE hd."maHD" = $1
    `;
    const rows = await chaySQL(sql, [maHD]);
    return rows.length > 0 ? Number(rows[0].giaThue ?? rows[0].giathue ?? 0) : 0;
  }

  static async themHoaDon(hd) {
    const sql = `
      INSERT INTO "HoaDon" (
        "maHoaDon", "kyHoaDon", "dienCu", "dienMoi",
        "nuocCu", "nuocMoi", "phiDichVu", "khoanKhac",
        "tongHoaDon", "hinhThucTT", "trangThai", "maHD"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    const params = [
      hd.maHoaDon,
      hd.kyHoaDon,
      Number(hd.dienCu ?? 0),
      Number(hd.dienMoi ?? 0),
      Number(hd.nuocCu ?? 0),
      Number(hd.nuocMoi ?? 0),
      Number(hd.phiDichVu ?? 0),
      Number(hd.khoanKhac ?? 0),
      Number(hd.tongHoaDon ?? 0),
      hd.hinhThucTT ?? null,
      hd.trangThai || 'Chưa thanh toán',
      hd.maHD
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaHoaDon(rows[0]) : null;
  }

  static async capNhatHoaDon(hd) {
    const sql = `
      UPDATE "HoaDon"
      SET
        "kyHoaDon" = $2,
        "dienCu" = $3,
        "dienMoi" = $4,
        "nuocCu" = $5,
        "nuocMoi" = $6,
        "phiDichVu" = $7,
        "khoanKhac" = $8,
        "tongHoaDon" = $9,
        "hinhThucTT" = $10,
        "trangThai" = $11,
        "maHD" = $12
      WHERE "maHoaDon" = $1
      RETURNING *
    `;
    const params = [
      hd.maHoaDon,
      hd.kyHoaDon,
      Number(hd.dienCu ?? 0),
      Number(hd.dienMoi ?? 0),
      Number(hd.nuocCu ?? 0),
      Number(hd.nuocMoi ?? 0),
      Number(hd.phiDichVu ?? 0),
      Number(hd.khoanKhac ?? 0),
      Number(hd.tongHoaDon ?? 0),
      hd.hinhThucTT ?? null,
      hd.trangThai,
      hd.maHD
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaHoaDon(rows[0]) : null;
  }

  static async xoaHoaDon(maHoaDon) {
    const sql = `DELETE FROM "HoaDon" WHERE "maHoaDon" = $1 RETURNING "maHoaDon"`;
    const rows = await chaySQL(sql, [maHoaDon]);
    return rows.length > 0
      ? { maHoaDon: rows[0].maHoaDon ?? rows[0].mahoadon }
      : null;
  }
}

module.exports = HoaDonDB;
