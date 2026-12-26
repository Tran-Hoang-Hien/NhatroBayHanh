const KhachThueDB = require("../data/KhachThueDB");

class KhachThue {
  constructor(duLieu = {}) {
    this.maKhachThue = duLieu.maKhachThue || null;
    this.maND = duLieu.maND || "";
    this.hoTen = duLieu.hoTen || "";
    this.soDienThoai = duLieu.soDienThoai || "";
    this.diaChi = duLieu.diaChi || "";
    this.soNguoiOCung = Number(duLieu.soNguoiOCung || 0);
  }

  static async layDanhSach() {
    try {
      const ds = await KhachThueDB.docDanhSachKhachThue();
      const ketQua = ds.map(function (item) {
        return {
          maKhachThue: item.maKhachThue,
          maND: item.maND,
          hoTen: item.hoTen,
          soDienThoai: item.soDienThoai,
          diaChi: item.diaChi,
          soNguoiOCung: Number(item.soNguoiOCung || 0)
        };
      });
      return { ok: true, data: ketQua, error: null };
    } catch (err) {
      console.error("Lỗi layDanhSach khách thuê:", err);
      return {
        ok: false,
        data: null,
        error: err.message || "Lỗi truy vấn danh sách khách thuê",
      };
    }
  }

  static async layThongTinKhach(maND) {
    try {
      if (!maND) {
        return { ok: false, data: null, error: "Thiếu mã người dùng (maND)" };
      }

      const khach = await KhachThueDB.docKhachThue(maND);
      if (!khach) {
        return { ok: false, data: null, error: "Không tìm thấy khách thuê" };
      }

      const obj = new KhachThue(khach);
      return { ok: true, data: obj, error: null };
    } catch (err) {
      console.error("Lỗi layThongTinKhach:", err);
      return {
        ok: false,
        data: null,
        error: err.message || "Lỗi truy vấn khách thuê",
      };
    }
  }
}

module.exports = KhachThue;
