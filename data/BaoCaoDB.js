const { chaySQL } = require('./db');
const HoaDonDB = require('./HoaDonDB');

function chuanHoaBaoCao(row) {
  if (!row) return null;
  return {
    maBaoCao: row.maBaoCao ?? row.mabaocao ?? null,
    kyBaoCao: row.kyBaoCao ?? row.kybaocao ?? '',
    doanhThuThang: Number(row.doanhThuThang ?? row.doanhthuthang ?? 0),
    daThuThangNay: Number(row.daThuThangNay ?? row.dathuthangnay ?? 0),
    tongTienNo: Number(row.tongTienNo ?? row.tongtienno ?? 0),
    chiPhiSuaSuCo: Number(row.chiPhiSuaSuCo ?? row.chiphisuasuco ?? 0)
  };
}

class BaoCaoDB {
  static async docBaoCao(kyBaoCao) {
    const sql = `
      SELECT
        "maBaoCao",
        "kyBaoCao",
        "doanhThuThang",
        "daThuThangNay",
        "tongTienNo",
        "chiPhiSuaSuCo"
      FROM "BaoCao"
      WHERE "kyBaoCao" = $1
      LIMIT 1
    `;
    const rows = await chaySQL(sql, [kyBaoCao]);
    return rows.length > 0 ? chuanHoaBaoCao(rows[0]) : null;
  }

  static async tinhTongHopTheoKy(kyHoaDon) {
    const hasFilter = Boolean(kyHoaDon);
    const whereClause = hasFilter ? `WHERE "kyHoaDon" = $1` : '';
    const params = hasFilter ? [kyHoaDon] : [];

    const sqlTongHop = `
      SELECT
        COALESCE(SUM("tongHoaDon"), 0) AS "doanhThuThang",
        COALESCE(SUM(CASE WHEN "trangThai" = 'Đã thanh toán' THEN "tongHoaDon" ELSE 0 END), 0) AS "daThuThangNay",
        COALESCE(SUM(CASE WHEN "trangThai" IN ('Chưa thanh toán', 'Còn nợ') THEN "tongHoaDon" ELSE 0 END), 0) AS "tongTienNo"
      FROM "HoaDon"
      ${whereClause}
    `;

    const [tongRows, dsHoaDon, baoCaoLuu] = await Promise.all([
      chaySQL(sqlTongHop, params),
      HoaDonDB.docHoaDonTheoKy(kyHoaDon),
      hasFilter ? BaoCaoDB.docBaoCao(kyHoaDon).catch(() => null) : Promise.resolve(null)
    ]);

    const dong = tongRows[0] || {};
    return {
      kyBaoCao: kyHoaDon || 'Tất cả',
      doanhThuThang: Number(dong.doanhThuThang ?? dong.doanhthuthang ?? 0),
      daThuThangNay: Number(dong.daThuThangNay ?? dong.dathuthangnay ?? 0),
      tongTienNo: Number(dong.tongTienNo ?? dong.tongtienno ?? 0),
      chiPhiSuaSuCo: baoCaoLuu ? Number(baoCaoLuu.chiPhiSuaSuCo || 0) : 0,
      dsHoaDon
    };
  }
}

module.exports = BaoCaoDB;
