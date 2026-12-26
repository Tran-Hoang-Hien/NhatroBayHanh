const { chaySQL } = require('./db');

function dinhDangNgayISO(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  return String(val).slice(0, 10);
}

function chuanHoaHopDong(row) {
  if (!row) return null;
  return {
    maHD: row.maHD ?? row.mahd ?? null,
    ngayBatDau: dinhDangNgayISO(row.ngayBatDau ?? row.ngaybatdau),
    ngayKetThuc: dinhDangNgayISO(row.ngayKetThuc ?? row.ngayketthuc),
    giaThue: Number(row.giaThue ?? row.giathue ?? 0),
    tienCoc: Number(row.tienCoc ?? row.tiencoc ?? 0),
    banKyPDF: row.banKyPDF ?? row.bankypdf ?? '',
    trangThai: row.trangThai ?? row.trangthai ?? 'Đang hiệu lực',
    maKhachThue: row.maKhachThue ?? row.makhachthue ?? null,
    maPhong: row.maPhong ?? row.maphong ?? null,
    tenPhong: row.tenPhong ?? row.tenphong ?? null,
    tang: row.tang ?? null,
    hoTen: row.hoTen ?? row.hoten ?? null,
    maND: row.maND ?? row.mand ?? null
  };
}

const SELECT_HOPDONG_JOIN = `
  SELECT
    hd."maHD",
    hd."ngayBatDau",
    hd."ngayKetThuc",
    hd."giaThue",
    hd."tienCoc",
    hd."banKyPDF",
    hd."trangThai",
    hd."maKhachThue",
    hd."maPhong",
    p."tenPhong",
    p."tang",
    kt."maND",
    nd."hoTen"
  FROM "HopDongThue" hd
  LEFT JOIN "PhongTro" p ON hd."maPhong" = p."maPhong"
  LEFT JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
  LEFT JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
`;

class HopDongThueDB {
  static async docHopDong(maHD) {
    const sql = `${SELECT_HOPDONG_JOIN} WHERE hd."maHD" = $1`;
    const rows = await chaySQL(sql, [maHD]);
    return rows.length > 0 ? chuanHoaHopDong(rows[0]) : null;
  }

  static async docHopDongTheoKhach(maND) {
    const sql = `
      ${SELECT_HOPDONG_JOIN}
      WHERE kt."maND" = $1 OR hd."maKhachThue" = $1
      ORDER BY hd."ngayBatDau" DESC
    `;
    const rows = await chaySQL(sql, [maND]);
    return rows.map(chuanHoaHopDong);
  }

  static async docDanhSachHopDong(boLoc = {}) {
    const dieuKien = [];
    const params = [];

    if (boLoc.tuKhoa) {
      params.push(`%${String(boLoc.tuKhoa).trim()}%`);
      const p = `$${params.length}`;
      dieuKien.push(`(hd."maHD" ILIKE ${p} OR p."tenPhong" ILIKE ${p} OR nd."hoTen" ILIKE ${p})`);
    }
    if (boLoc.trangThai) {
      params.push(String(boLoc.trangThai).trim());
      dieuKien.push(`hd."trangThai" = $${params.length}`);
    }
    if (boLoc.maND) {
      params.push(String(boLoc.maND).trim());
      const p = `$${params.length}`;
      dieuKien.push(`(kt."maND" = ${p} OR hd."maKhachThue" = ${p})`);
    }

    const where = dieuKien.length > 0 ? `WHERE ${dieuKien.join(' AND ')}` : '';
    const sql = `${SELECT_HOPDONG_JOIN} ${where} ORDER BY hd."maHD" ASC`;
    const rows = await chaySQL(sql, params);
    return rows.map(chuanHoaHopDong);
  }

  static async themHopDong(hd) {
    const sql = `
      INSERT INTO "HopDongThue" (
        "maHD", "ngayBatDau", "ngayKetThuc", "giaThue",
        "tienCoc", "banKyPDF", "trangThai", "maKhachThue", "maPhong"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const params = [
      hd.maHD,
      hd.ngayBatDau,
      hd.ngayKetThuc,
      Number(hd.giaThue ?? 0),
      Number(hd.tienCoc ?? 0),
      hd.banKyPDF || '',
      hd.trangThai || 'Đang hiệu lực',
      hd.maKhachThue,
      hd.maPhong
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaHopDong(rows[0]) : null;
  }

  static async capNhatHopDong(hd) {
    const sql = `
      UPDATE "HopDongThue"
      SET
        "ngayBatDau" = $2,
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
      Number(hd.giaThue ?? 0),
      Number(hd.tienCoc ?? 0),
      hd.banKyPDF || '',
      hd.trangThai
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaHopDong(rows[0]) : null;
  }

  static async xoaHopDong(maHD) {
    const sql = `DELETE FROM "HopDongThue" WHERE "maHD" = $1 RETURNING "maHD"`;
    const rows = await chaySQL(sql, [maHD]);
    return rows.length > 0 ? { maHD: rows[0].maHD ?? rows[0].mahd } : null;
  }
}

module.exports = HopDongThueDB;
