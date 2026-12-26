const HopDongThueDB = require('../data/HopDongThueDB');
const PhongTro = require('./PhongTro');

class ChuTro {
  constructor(duLieu = {}) {
    this.maChuTro = duLieu.maChuTro || '';
    this.maND = duLieu.maND || '';
    this.hoTen = duLieu.hoTen || '';
    this.soDienThoai = duLieu.soDienThoai || '';
  }

  static async duyetThanhLyHopDong(maHD) {
    try {
      const hd = await HopDongThueDB.docHopDong(maHD);
      if (!hd) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }

      const hdCapNhat = {
        maHD: hd.maHD,
        ngayBatDau: hd.ngayBatDau,
        ngayKetThuc: hd.ngayKetThuc,
        giaThue: Number(hd.giaThue),
        tienCoc: Number(hd.tienCoc),
        banKyPDF: hd.banKyPDF || '',
        trangThai: 'Đã thanh lý'
      };
      await HopDongThueDB.capNhatHopDong(hdCapNhat);

      if (hd.maPhong) {
        await PhongTro.capNhatTrangThaiPhong(hd.maPhong, 'Trống');
      }

      return {
        ok: true,
        data: { maHD: hd.maHD, trangThai: 'Đã thanh lý', maPhong: hd.maPhong },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }
}

module.exports = ChuTro;
