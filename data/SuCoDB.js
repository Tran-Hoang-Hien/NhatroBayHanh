const { chaySQL } = require('./db');

function dinhDangNgayISO(val) {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function chuanHoaSuCo(row) {
  if (!row) return null;
  return {
    maSuCo: row.maSuCo ?? row.masuco ?? null,
    moTa: row.moTa ?? row.mota ?? '',
    ngayBao: dinhDangNgayISO(row.ngayBao ?? row.ngaybao),
    trangThai: row.trangThai ?? row.trangthai ?? 'Chờ xử lý',
    chiPhiSuaChua: Number(row.chiPhiSuaChua ?? row.chiphisuachua ?? 0),
    maPhong: row.maPhong ?? row.maphong ?? null,
    tenPhong: row.tenPhong ?? row.tenphong ?? null,
    maKhachThue: row.maKhachThue ?? row.makhachthue ?? null,
    maND: row.maND ?? row.mand ?? null,
    hoTen: row.hoTen ?? row.hoten ?? null
  };
}

const SELECT_SUCO_JOIN = `
  SELECT
    sc."maSuCo",
    sc."moTa",
    sc."ngayBao",
    sc."trangThai",
    sc."chiPhiSuaChua",
    sc."maPhong",
    sc."maKhachThue",
    p."tenPhong",
    kt."maND",
    nd."hoTen"
  FROM "SuCo" sc
  LEFT JOIN "PhongTro" p ON sc."maPhong" = p."maPhong"
  LEFT JOIN "KhachThue" kt ON sc."maKhachThue" = kt."maKhachThue"
  LEFT JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
`;

class SuCoDB {
  static async docDanhSachSuCo(boLoc = {}) {
    const dieuKien = [];
    const params = [];

    if (boLoc.trangThai) {
      params.push(String(boLoc.trangThai).trim());
      dieuKien.push(`sc."trangThai" = $${params.length}`);
    }
    if (boLoc.maND) {
      params.push(String(boLoc.maND).trim());
      const p = `$${params.length}`;
      dieuKien.push(`(kt."maND" = ${p} OR sc."maKhachThue" = ${p})`);
    }
    if (boLoc.maPhong) {
      params.push(String(boLoc.maPhong).trim());
      dieuKien.push(`sc."maPhong" = $${params.length}`);
    }

    const where = dieuKien.length > 0 ? `WHERE ${dieuKien.join(' AND ')}` : '';
    const sql = `${SELECT_SUCO_JOIN} ${where} ORDER BY sc."ngayBao" DESC, sc."maSuCo" DESC`;
    const rows = await chaySQL(sql, params);
    return rows.map(chuanHoaSuCo);
  }

  static async docSuCo(maSuCo) {
    const sql = `${SELECT_SUCO_JOIN} WHERE sc."maSuCo" = $1`;
    const rows = await chaySQL(sql, [maSuCo]);
    return rows.length > 0 ? chuanHoaSuCo(rows[0]) : null;
  }

  static async themSuCo(sc) {
    const sql = `
      INSERT INTO "SuCo" ("maSuCo", "moTa", "ngayBao", "trangThai", "chiPhiSuaChua", "maPhong", "maKhachThue")
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const params = [
      sc.maSuCo,
      sc.moTa,
      sc.ngayBao || new Date().toISOString().slice(0, 10),
      sc.trangThai || 'Chờ xử lý',
      Number(sc.chiPhiSuaChua ?? 0),
      sc.maPhong,
      sc.maKhachThue
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaSuCo(rows[0]) : null;
  }

  static async capNhatSuCo(sc) {
    const sql = `
      UPDATE "SuCo"
      SET
        "moTa" = $2,
        "trangThai" = $3,
        "chiPhiSuaChua" = $4
      WHERE "maSuCo" = $1
      RETURNING *
    `;
    const params = [
      sc.maSuCo,
      sc.moTa,
      sc.trangThai,
      Number(sc.chiPhiSuaChua ?? 0)
    ];
    const rows = await chaySQL(sql, params);
    return rows.length > 0 ? chuanHoaSuCo(rows[0]) : null;
  }
}

module.exports = SuCoDB;
