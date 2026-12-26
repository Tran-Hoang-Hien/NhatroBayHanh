const { chaySQL } = require('./db');

class KhachThueDB {
  static async docKhachThue(maND) {
    const sql = `
      SELECT kt."maKhachThue", kt."maND", nd."hoTen", kt."soDienThoai", kt."diaChi", kt."soNguoiOCung"
      FROM "KhachThue" kt
      JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      WHERE kt."maND" = $1
    `;
    const rows = await chaySQL(sql, [maND]);
    return rows[0] || null;
  }

  static async docDanhSachKhachThue() {
    const sql = `
      SELECT kt."maKhachThue", kt."maND", nd."hoTen", kt."soDienThoai", kt."diaChi", kt."soNguoiOCung"
      FROM "KhachThue" kt
      JOIN "NguoiDung" nd ON kt."maND" = nd."maND"
      ORDER BY kt."maKhachThue" ASC
    `;
    return await chaySQL(sql, []);
  }
}

module.exports = KhachThueDB;
