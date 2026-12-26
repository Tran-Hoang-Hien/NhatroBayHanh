const PhongTroDB = require('../data/PhongTroDB');

const TRANG_THAI_PHONG = ['Trống', 'Đã thuê', 'Có sự cố'];

class PhongTro {
  constructor(duLieu = {}) {
    this.maPhong = duLieu.maPhong ?? null;
    this.tenPhong = duLieu.tenPhong ?? '';
    this.tang = duLieu.tang ?? '';
    this.giaThue = Number(duLieu.giaThue ?? 0);
    this.trangThai = duLieu.trangThai || 'Trống';
    this.maChuTro = duLieu.maChuTro || 'CT001';
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await PhongTroDB.docDanhSachPhong(boLoc);
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi tải danh sách phòng trọ.' };
    }
  }

  static async themPhong(duLieu = {}) {
    try {
      if (!duLieu.maPhong || !duLieu.tenPhong || !duLieu.tang) {
        return { ok: false, data: null, error: 'Vui lòng nhập đầy đủ mã phòng, tên phòng và tầng.' };
      }
      const giaThue = Number(duLieu.giaThue);
      if (Number.isNaN(giaThue) || giaThue < 0) {
        return { ok: false, data: null, error: 'Giá thuê phải là số lớn hơn hoặc bằng 0.' };
      }
      const trangThai = duLieu.trangThai || 'Trống';
      if (!TRANG_THAI_PHONG.includes(trangThai)) {
        return { ok: false, data: null, error: `Trạng thái phòng không hợp lệ: ${trangThai}.` };
      }

      const phong = new PhongTro({
        maPhong: String(duLieu.maPhong).trim(),
        tenPhong: String(duLieu.tenPhong).trim(),
        tang: String(duLieu.tang).trim(),
        giaThue,
        trangThai,
        maChuTro: duLieu.maChuTro ? String(duLieu.maChuTro).trim() : 'CT001'
      });

      const daTao = await PhongTroDB.themPhong(phong);
      return { ok: true, data: daTao, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể thêm phòng trọ.' };
    }
  }

  static async capNhatPhong(maPhong, duLieu = {}) {
    try {
      if (!maPhong) {
        return { ok: false, data: null, error: 'Thiếu mã phòng cần cập nhật.' };
      }
      const hienTai = await PhongTroDB.docPhongTro(maPhong);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy phòng ${maPhong}.` };
      }

      const giaThue = duLieu.giaThue !== undefined ? Number(duLieu.giaThue) : hienTai.giaThue;
      if (Number.isNaN(giaThue) || giaThue < 0) {
        return { ok: false, data: null, error: 'Giá thuê không hợp lệ.' };
      }

      const trangThai = duLieu.trangThai ?? hienTai.trangThai;
      if (!TRANG_THAI_PHONG.includes(trangThai)) {
        return { ok: false, data: null, error: `Trạng thái phòng không hợp lệ: ${trangThai}.` };
      }

      const phongMoi = new PhongTro({
        ...hienTai,
        ...duLieu,
        maPhong,
        giaThue,
        trangThai
      });

      const daSua = await PhongTroDB.capNhatPhong(phongMoi);
      return { ok: true, data: daSua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể cập nhật phòng trọ.' };
    }
  }

  static async xoaPhong(maPhong) {
    try {
      if (!maPhong) {
        return { ok: false, data: null, error: 'Thiếu mã phòng cần xóa.' };
      }
      const hienTai = await PhongTroDB.docPhongTro(maPhong);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy phòng ${maPhong}.` };
      }
      if (hienTai.trangThai === 'Đã thuê') {
        return { ok: false, data: null, error: 'Không được xóa phòng đang ở trạng thái "Đã thuê".' };
      }

      const daXoa = await PhongTroDB.xoaPhong(maPhong);
      return { ok: true, data: daXoa, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể xóa phòng trọ.' };
    }
  }

  static async capNhatTrangThaiPhong(maPhong, trangThai) {
    try {
      if (!TRANG_THAI_PHONG.includes(trangThai)) {
        return { ok: false, data: null, error: `Trạng thái phòng không hợp lệ: ${trangThai}.` };
      }
      return await PhongTro.capNhatPhong(maPhong, { trangThai });
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi cập nhật trạng thái phòng.' };
    }
  }
}

module.exports = PhongTro;
