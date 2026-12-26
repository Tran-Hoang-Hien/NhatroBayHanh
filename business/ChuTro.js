const HopDongThue = require('./HopDongThue');

class ChuTro {
  constructor(duLieu = {}) {
    this.maChuTro = duLieu.maChuTro ?? 'CT001';
    this.maND = duLieu.maND ?? 'CT001';
    this.hoTen = duLieu.hoTen ?? 'Chủ trọ (Bảy Hạnh)';
    this.soDienThoai = duLieu.soDienThoai ?? '';
  }

  static async duyetThanhLyHopDong(maHD) {
    return await HopDongThue.thanhLyHopDong(maHD);
  }
}

module.exports = ChuTro;
