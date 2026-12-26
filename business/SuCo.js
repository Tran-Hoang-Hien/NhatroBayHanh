const SuCoDB = require('../data/SuCoDB');

const TRANG_THAI_SUCO = ['Chờ xử lý', 'Đang xử lý', 'Hoàn thành'];

class SuCo {
  constructor(duLieu = {}) {
    this.maSuCo = duLieu.maSuCo ?? null;
    this.moTa = duLieu.moTa ?? '';
    this.ngayBao = duLieu.ngayBao || new Date().toISOString().slice(0, 10);
    this.trangThai = duLieu.trangThai || 'Chờ xử lý';
    this.chiPhiSuaChua = Number(duLieu.chiPhiSuaChua ?? 0);
    this.maPhong = duLieu.maPhong ?? null;
    this.maKhachThue = duLieu.maKhachThue ?? null;
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await SuCoDB.docDanhSachSuCo(boLoc);
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi tải danh sách sự cố.' };
    }
  }

  static async baoCaoSuCo(duLieu = {}) {
    try {
      if (!duLieu.moTa || !duLieu.maPhong || !duLieu.maKhachThue) {
        return { ok: false, data: null, error: 'Vui lòng nhập đầy đủ mô tả sự cố, mã phòng và khách thuê.' };
      }
      const maSuCo = duLieu.maSuCo
        ? String(duLieu.maSuCo).trim()
        : 'SC' + String(Date.now()).slice(-4);

      const sc = new SuCo({
        maSuCo,
        moTa: String(duLieu.moTa).trim(),
        ngayBao: duLieu.ngayBao || new Date().toISOString().slice(0, 10),
        trangThai: 'Chờ xử lý',
        chiPhiSuaChua: 0,
        maPhong: String(duLieu.maPhong).trim(),
        maKhachThue: String(duLieu.maKhachThue).trim()
      });

      const daTao = await SuCoDB.themSuCo(sc);
      return { ok: true, data: daTao, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể gửi báo cáo sự cố.' };
    }
  }

  static async capNhatXuLy(maSuCo, duLieu = {}) {
    try {
      const hienTai = await SuCoDB.docSuCo(maSuCo);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy sự cố ${maSuCo}.` };
      }
      const trangThai = duLieu.trangThai ?? hienTai.trangThai;
      if (!TRANG_THAI_SUCO.includes(trangThai)) {
        return { ok: false, data: null, error: `Trạng thái xử lý không hợp lệ: ${trangThai}.` };
      }
      const chiPhiSuaChua = duLieu.chiPhiSuaChua !== undefined
        ? Number(duLieu.chiPhiSuaChua)
        : hienTai.chiPhiSuaChua;
      if (Number.isNaN(chiPhiSuaChua) || chiPhiSuaChua < 0) {
        return { ok: false, data: null, error: 'Chi phí sửa chữa không được âm.' };
      }

      const daCapNhat = await SuCoDB.capNhatSuCo({
        ...hienTai,
        moTa: duLieu.moTa !== undefined ? String(duLieu.moTa).trim() : hienTai.moTa,
        trangThai,
        chiPhiSuaChua
      });
      return { ok: true, data: daCapNhat, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể cập nhật xử lý sự cố.' };
    }
  }
}

module.exports = SuCo;
