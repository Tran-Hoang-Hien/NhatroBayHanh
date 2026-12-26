const HopDongThueDB = require('../data/HopDongThueDB');
const PhongTroDB = require('../data/PhongTroDB');
const KhachThueDB = require('../data/KhachThueDB');
const HoaDonDB = require('../data/HoaDonDB');
const PhongTro = require('./PhongTro');

const TRANG_THAI_HD = ['Đang hiệu lực', 'Sắp hết hạn', 'Chờ thanh lý', 'Đã thanh lý'];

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
      if (TRANG_THAI_HD.indexOf(hd.trangThai) === -1) {
        return { ok: false, data: null, error: 'Trang thai hop dong khong hop le' };
      }
      if (new Date(hd.ngayKetThuc).getTime() <= new Date(hd.ngayBatDau).getTime()) {
        return { ok: false, data: null, error: 'Ngay ket thuc phai sau ngay bat dau' };
      }
      if (hd.giaThue < 0 || hd.tienCoc < 0) {
        return { ok: false, data: null, error: 'Gia thue va tien coc khong duoc am' };
      }

      const daCo = await HopDongThueDB.docHopDong(hd.maHD);
      if (daCo) {
        return { ok: false, data: null, error: 'Ma hop dong da ton tai' };
      }

      // Kiem tra khoa ngoai truoc khi ghi de bao loi tho cua PostgreSQL
      const phong = await PhongTroDB.docPhongTro(hd.maPhong);
      if (!phong) {
        return { ok: false, data: null, error: 'Khong tim thay phong ' + hd.maPhong };
      }

      const khach = await KhachThueDB.docKhachThueTheoMa(hd.maKhachThue);
      if (!khach) {
        return { ok: false, data: null, error: 'Khong tim thay khach thue ' + hd.maKhachThue };
      }

      const dsHienCo = await HopDongThueDB.docDanhSachHopDong({});
      const dangCoHopDongHieuLuc = dsHienCo.some(function (item) {
        return item.maPhong === hd.maPhong &&
          (item.trangThai === 'Đang hiệu lực' || item.trangThai === 'Sắp hết hạn');
      });
      if (dangCoHopDongHieuLuc) {
        return { ok: false, data: null, error: 'Phong ' + hd.maPhong + ' dang co hop dong con hieu luc' };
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
      const cu = await HopDongThueDB.docHopDong(maHD);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong de xoa' };
      }

      // Hoa don tham chieu den hop dong -> khong the xoa khi con hoa don
      const dsHoaDon = await HoaDonDB.docHoaDonTheoHD(maHD);
      if (dsHoaDon.length > 0) {
        return {
          ok: false,
          data: null,
          error: 'Khong the xoa hop dong ' + maHD + ' vi da co hoa don lien quan'
        };
      }

      const daXoa = await HopDongThueDB.xoaHopDong(maHD);
      if (!daXoa) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong de xoa' };
      }

      // Tra phong ve trang thai Trong neu hop dong chua thanh ly
      if (cu.maPhong && cu.trangThai !== 'Đã thanh lý') {
        await PhongTro.capNhatTrangThaiPhong(cu.maPhong, 'Trống');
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

  // Khach thue gui yeu cau tra phong -> hop dong chuyen sang "Chờ thanh lý"
  static async yeuCauTraPhong(maHD) {
    try {
      const cu = await HopDongThueDB.docHopDong(maHD);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay hop dong' };
      }
      if (cu.trangThai === 'Đã thanh lý') {
        return { ok: false, data: null, error: 'Hop dong ' + maHD + ' da duoc thanh ly' };
      }
      if (cu.trangThai === 'Chờ thanh lý') {
        return {
          ok: true,
          data: { maHD: maHD, trangThai: 'Chờ thanh lý', maPhong: cu.maPhong },
          error: null
        };
      }

      await HopDongThueDB.capNhatHopDong({
        maHD: maHD,
        ngayBatDau: cu.ngayBatDau,
        ngayKetThuc: cu.ngayKetThuc,
        giaThue: Number(cu.giaThue),
        tienCoc: Number(cu.tienCoc),
        banKyPDF: cu.banKyPDF || '',
        trangThai: 'Chờ thanh lý'
      });

      return {
        ok: true,
        data: { maHD: maHD, trangThai: 'Chờ thanh lý', maPhong: cu.maPhong },
        error: null
      };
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
      if (cu.trangThai === 'Đã thanh lý') {
        return { ok: false, data: null, error: 'Hop dong ' + maHD + ' da duoc thanh ly' };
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
