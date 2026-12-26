const { chaySQL } = require('./db');

class PhongTroDB {
  static async docDanhSachPhong(boLoc = {}) {
    const dieuKien = [];
    const thamSo = [];

    if (boLoc.tenPhong && boLoc.tenPhong.trim() !== '') {
      thamSo.push('%' + boLoc.tenPhong.trim() + '%');
      dieuKien.push('"tenPhong" ILIKE $' + thamSo.length);
    }

    if (boLoc.trangThai && boLoc.trangThai !== 'Tất cả') {
      thamSo.push(boLoc.trangThai);
      dieuKien.push('"trangThai" = $' + thamSo.length);
    }

    let sql = 'SELECT "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro" FROM "PhongTro"';
    if (dieuKien.length > 0) {
      sql += ' WHERE ' + dieuKien.join(' AND ');
    }
    sql += ' ORDER BY "maPhong" ASC';

    return await chaySQL(sql, thamSo);
  }

  static async docPhongTro(maPhong) {
    const sql = 'SELECT "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro" FROM "PhongTro" WHERE "maPhong" = $1';
    const rows = await chaySQL(sql, [maPhong]);
    return rows[0] || null;
  }

  static async themPhong(phong) {
    const sql = `
      INSERT INTO "PhongTro" ("maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro")
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro"
    `;
    const params = [
      phong.maPhong,
      phong.tenPhong,
      phong.tang,
      Number(phong.giaThue),
      phong.trangThai,
      phong.maChuTro
    ];
    const rows = await chaySQL(sql, params);
    return rows[0];
  }

  static async capNhatPhong(phong) {
    const sql = `
      UPDATE "PhongTro"
      SET "tenPhong" = $2,
          "tang" = $3,
          "giaThue" = $4,
          "trangThai" = $5
      WHERE "maPhong" = $1
      RETURNING "maPhong", "tenPhong", "tang", "giaThue", "trangThai", "maChuTro"
    `;
    const params = [
      phong.maPhong,
      phong.tenPhong,
      phong.tang,
      Number(phong.giaThue),
      phong.trangThai
    ];
    const rows = await chaySQL(sql, params);
    return rows[0] || null;
  }

  static async xoaPhong(maPhong) {
    const sql = 'DELETE FROM "PhongTro" WHERE "maPhong" = $1 RETURNING "maPhong"';
    const rows = await chaySQL(sql, [maPhong]);
    return rows[0] || null;
  }
}

module.exports = PhongTroDB;
