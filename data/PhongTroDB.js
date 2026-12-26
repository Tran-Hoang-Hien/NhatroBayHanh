const { chaySQL } = require('./db');

function chuanHoaPhong(row) {
  if (!row) return null;
  return {
    maPhong: row.maPhong ?? row.maphong ?? null,
    tenPhong: row.tenPhong ?? row.tenphong ?? '',
    tang: row.tang ?? '',
    giaThue: Number(row.giaThue ?? row.giathue ?? 0),
    trangThai: row.trangThai ?? row.trangthai ?? 'Trống',
    maChuTro: row.maChuTro ?? row.machutro ?? 'CT001'
  };
}

class PhongTroDB {
  static async docDanhSachPhong(boLoc = {}) {
    const dieuKien = [];
    const params = [];

    if (boLoc.tenPhong) {
      params.push(`%${String(boLoc.tenPhong).trim()}%`);
      dieuKien.push(`("tenPhong" ILIKE $${params.length} OR "maPhong" ILIKE $${params.length})`);
    }
    if (boLoc.trangThai) {
      params.push(String(boLoc.trangThai).trim());
      dieuKien.push(`"trangThai" = $${params.length}`);
    }

    const where = dieuKien.length > 0 ? `WHERE ${dieuKien.join(' AND ')}` : '';
    const sql = `
      SELECT "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro"
      FROM "PhongTro"
      ${where}
      ORDER BY "maPhong" ASC
    `;
    const rows = await chaySQL(sql, params);
    return rows.map(chuanHoaPhong);
  }

  static async docPhongTro(maPhong) {
    const sql = `
      SELECT "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro"
      FROM "PhongTro"
      WHERE "maPhong" = $1
    `;
    const rows = await chaySQL(sql, [maPhong]);
    return rows.length > 0 ? chuanHoaPhong(rows[0]) : null;
  }

  static async themPhong(phong) {
    const sql = `
      INSERT INTO "PhongTro" ("maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro")
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const params = [
      phong.maPhong,
      phong.tenPhong,
      phong.tang,
      Number(phong.giaThue ?? 0),
      phong.trangThai || 'Trống',
      phong.maChuTro || 'CT001'
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaPhong(rows[0]) : null;
  }

  static async capNhatPhong(phong) {
    const sql = `
      UPDATE "PhongTro"
      SET
        "tenPhong" = $2,
        "tang" = $3,
        "giaThue" = $4,
        "trangThai" = $5
      WHERE "maPhong" = $1
      RETURNING *
    `;
    const params = [
      phong.maPhong,
      phong.tenPhong,
      phong.tang,
      Number(phong.giaThue ?? 0),
      phong.trangThai
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaPhong(rows[0]) : null;
  }

  static async xoaPhong(maPhong) {
    const sql = `DELETE FROM "PhongTro" WHERE "maPhong" = $1 RETURNING "maPhong"`;
    const rows = await chaySQL(sql, [maPhong]);
    return rows.length > 0 ? { maPhong: rows[0].maPhong ?? rows[0].maphong } : null;
  }
}

module.exports = PhongTroDB;
