const HopDongThueDB = require('../data/HopDongThueDB');
const PhongTro = require('./PhongTro');

const TRANG_THAI_HD = ['Đang hiệu lực', 'Sắp hết hạn', 'Đã thanh lý'];

class HopDongThue {
  constructor(duLieu = {}) {
    this.maHD = duLieu.maHD || '';
    this.ngayBatDau = duLieu.ngayBatDau || '';
    this.ngayKetThuc = duLieu.ngayKetThuc || '';
    this.giaThue = Number(duLieu.giaThue || 0);
    this.tienCoc = Number(duLieu.tienCoc || 0);
    this.banKyPDF = duLieu.banKyPDF || '';
    this.trangThai = duLieu.trangThai || 'Đang hiệu lực';
    this.maKhachThue = duLieu.maKhachThue || '';
    this.maPhong = duLieu.maPhong || '';
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await HopDongThueDB.docDanhSachHopDong(boLoc);
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async lapHopDong(duLieu) {
    try {
      const hd = new HopDongThue(duLieu);
      if (!hd.maHD || !hd.maKhachThue || !hd.maPhong || !hd.ngayBatDau || !hd.ngayKetThuc) {
        return { ok: false, data: null, error: 'Thieu thong tin hop dong bat buoc' };
      }

      const daCo = await HopDongThueDB.docHopDong(hd.maHD);
      if (daCo) {
        return { ok: false, data: null, error: 'Ma hop dong da ton tai' };
      }

      const taoMoi = await HopDongThueDB.themHopDong(hd);
      await PhongTro.capNhatTrangThaiPhong(hd.maPhong, 'Đã thuê');

      return { ok: true, data: taoMoi, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async kiemTraHieuLuc(maHD) {
    try {
      const hd = await HopDongThueDB.docHopDong(maHD);
      if (!hd) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }
      const conHieuLuc = hd.trangThai === 'Đang hiệu lực' || hd.trangThai === 'Sắp hết hạn';
      return { ok: true, data: { maHD: hd.maHD, trangThai: hd.trangThai, conHieuLuc: conHieuLuc }, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async capNhatHopDong(maHD, duLieu) {
    try {
      const cu = await HopDongThueDB.docHopDong(maHD);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }

      const trangThaiMoi = duLieu.trangThai || cu.trangThai;
      if (TRANG_THAI_HD.indexOf(trangThaiMoi) === -1) {
        return { ok: false, data: null, error: 'Trang thai hop dong khong hop le' };
      }

      const hdMoi = {
        maHD: maHD,
        ngayBatDau: duLieu.ngayBatDau !== undefined ? duLieu.ngayBatDau : cu.ngayBatDau,
        ngayKetThuc: duLieu.ngayKetThuc !== undefined ? duLieu.ngayKetThuc : cu.ngayKetThuc,
        giaThue: duLieu.giaThue !== undefined ? Number(duLieu.giaThue) : Number(cu.giaThue),
        tienCoc: duLieu.tienCoc !== undefined ? Number(duLieu.tienCoc) : Number(cu.tienCoc),
        banKyPDF: duLieu.banKyPDF !== undefined ? duLieu.banKyPDF : (cu.banKyPDF || ''),
        trangThai: trangThaiMoi
      };

      const sauSua = await HopDongThueDB.capNhatHopDong(hdMoi);
      return { ok: true, data: sauSua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async xoaHopDong(maHD) {
    try {
      const daXoa = await HopDongThueDB.xoaHopDong(maHD);
      if (!daXoa) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong de xoa' };
      }
      return { ok: true, data: { maHD: daXoa.maHD }, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async taiLenPDF(maHD, banKyPDF) {
    try {
      const cu = await HopDongThueDB.docHopDong(maHD);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }
      const sauSua = await HopDongThueDB.capNhatHopDong({
        maHD: maHD,
        ngayBatDau: cu.ngayBatDau,
        ngayKetThuc: cu.ngayKetThuc,
        giaThue: Number(cu.giaThue),
        tienCoc: Number(cu.tienCoc),
        banKyPDF: banKyPDF,
        trangThai: cu.trangThai
      });
      return { ok: true, data: sauSua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async thanhLyHopDong(maHD) {
    try {
      const cu = await HopDongThueDB.docHopDong(maHD);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }

      await HopDongThueDB.capNhatHopDong({
        maHD: maHD,
        ngayBatDau: cu.ngayBatDau,
        ngayKetThuc: cu.ngayKetThuc,
        giaThue: Number(cu.giaThue),
        tienCoc: Number(cu.tienCoc),
        banKyPDF: cu.banKyPDF || '',
        trangThai: 'Đã thanh lý'
      });

      if (cu.maPhong) {
        await PhongTro.capNhatTrangThaiPhong(cu.maPhong, 'Trống');
      }

      return {
        ok: true,
        data: { maHD: maHD, trangThai: 'Đã thanh lý', maPhong: cu.maPhong },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }
}

module.exports = HopDongThue;
