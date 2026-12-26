const { chaySQL } = require('./db');

class HopDongThueDB {
  static async docHopDong(maHD) {
    const sql = `
      SELECT hd."maHD", hd."ngayBatDau", hd."ngayKetThuc", hd."giaThue", hd."tienCoc",
             hd."banKyPDF", hd."trangThai", hd."maKhachThue", hd."maPhong",
             pt."tenPhong", nd."hoTen"
      FROM "HopDongThue" hd
      LEFT JOIN "PhongTro" pt ON hd."maPhong" = pt."maPhong"
      LEFT JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
      LEFT JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      WHERE hd."maHD" = $1
    `;
    const rows = await chaySQL(sql, [maHD]);
    return rows[0] || null;
  }

  static async docHopDongTheoKhach(maND) {
    const sql = `
      SELECT hd."maHD", hd."ngayBatDau", hd."ngayKetThuc", hd."giaThue", hd."tienCoc",
             hd."banKyPDF", hd."trangThai", hd."maKhachThue", hd."maPhong",
             pt."tenPhong", pt."tang", nd."hoTen"
      FROM "HopDongThue" hd
      JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
      JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      LEFT JOIN "PhongTro" pt ON hd."maPhong" = pt."maPhong"
      WHERE kt."maND" = $1
      ORDER BY hd."ngayBatDau" DESC
    `;
    return await chaySQL(sql, [maND]);
  }

  static async docDanhSachHopDong(boLoc = {}) {
    const dieuKien = [];
    const thamSo = [];

    if (boLoc.tuKhoa && boLoc.tuKhoa.trim() !== '') {
      thamSo.push('%' + boLoc.tuKhoa.trim() + '%');
      const idx = thamSo.length;
      dieuKien.push('(hd."maHD" ILIKE $' + idx + ' OR pt."tenPhong" ILIKE $' + idx + ' OR nd."hoTen" ILIKE $' + idx + ')');
    }

    if (boLoc.trangThai && boLoc.trangThai !== 'Tất cả') {
      thamSo.push(boLoc.trangThai);
      dieuKien.push('hd."trangThai" = $' + thamSo.length);
    }

    if (boLoc.maND && boLoc.maND.trim() !== '') {
      thamSo.push(boLoc.maND.trim());
      dieuKien.push('kt."maND" = $' + thamSo.length);
    }

    let sql = `
      SELECT hd."maHD", hd."ngayBatDau", hd."ngayKetThuc", hd."giaThue", hd."tienCoc",
             hd."banKyPDF", hd."trangThai", hd."maKhachThue", hd."maPhong",
             pt."tenPhong", pt."tang", nd."hoTen", kt."maND"
      FROM "HopDongThue" hd
      LEFT JOIN "PhongTro" pt ON hd."maPhong" = pt."maPhong"
      LEFT JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
      LEFT JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
    `;
    if (dieuKien.length > 0) {
      sql += ' WHERE ' + dieuKien.join(' AND ');
    }
    sql += ' ORDER BY hd."maHD" ASC';

    return await chaySQL(sql, thamSo);
  }

  static async themHopDong(hd) {
    const sql = `
      INSERT INTO "HopDongThue" (
        "maHD", "ngayBatDau", "ngayKetThuc", "giaThue", "tienCoc",
        "banKyPDF", "trangThai", "maKhachThue", "maPhong"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const params = [
      hd.maHD,
      hd.ngayBatDau,
      hd.ngayKetThuc,
      Number(hd.giaThue),
      Number(hd.tienCoc),
      hd.banKyPDF || '',
      hd.trangThai || 'Đang hiệu lực',
      hd.maKhachThue,
      hd.maPhong
    ];
    const rows = await chaySQL(sql, params);
    return rows[0];
  }

  static async capNhatHopDong(hd) {
    const sql = `
      UPDATE "HopDongThue"
      SET "ngayBatDau" = $2,
          "ngayKetThuc" = $3,
          "giaThue" = $4,
          "tienCoc" = $5,
          "banKyPDF" = $6,
          "trangThai" = $7
      WHERE "maHD" = $1
      RETURNING *
    `;
    const params = [
      hd.maHD,
      hd.ngayBatDau,
      hd.ngayKetThuc,
      Number(hd.giaThue),
      Number(hd.tienCoc),
      hd.banKyPDF || '',
      hd.trangThai
    ];
    const rows = await chaySQL(sql, params);
    return rows[0] || null;
  }

  static async xoaHopDong(maHD) {
    const sql = 'DELETE FROM "HopDongThue" WHERE "maHD" = $1 RETURNING "maHD"';
    const rows = await chaySQL(sql, [maHD]);
    return rows[0] || null;
  }
}

module.exports = HopDongThueDB;
