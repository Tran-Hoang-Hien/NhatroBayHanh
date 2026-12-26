const HopDongThueDB = require('../data/HopDongThueDB');
const PhongTro = require('./PhongTro');

const TRANG_THAI_HD = ['Đang hiệu lực', 'Sắp hết hạn', 'Đã thanh lý'];

class HopDongThue {
  constructor(duLieu = {}) {
    this.maHD = duLieu.maHD ?? null;
    this.ngayBatDau = duLieu.ngayBatDau ?? '';
    this.ngayKetThuc = duLieu.ngayKetThuc ?? '';
    this.giaThue = Number(duLieu.giaThue ?? 0);
    this.tienCoc = Number(duLieu.tienCoc ?? 0);
    this.banKyPDF = duLieu.banKyPDF ?? '';
    this.trangThai = duLieu.trangThai || 'Đang hiệu lực';
    this.maKhachThue = duLieu.maKhachThue ?? null;
    this.maPhong = duLieu.maPhong ?? null;
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await HopDongThueDB.docDanhSachHopDong(boLoc);
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi tải danh sách hợp đồng.' };
    }
  }

  static async lapHopDong(duLieu = {}) {
    try {
      if (!duLieu.maHD || !duLieu.ngayBatDau || !duLieu.ngayKetThuc || !duLieu.maKhachThue || !duLieu.maPhong) {
        return { ok: false, data: null, error: 'Thiếu thông tin bắt buộc để lập hợp đồng.' };
      }
      if (new Date(duLieu.ngayKetThuc) <= new Date(duLieu.ngayBatDau)) {
        return { ok: false, data: null, error: 'Ngày kết thúc hợp đồng phải lớn hơn ngày bắt đầu.' };
      }
      const giaThue = Number(duLieu.giaThue ?? 0);
      const tienCoc = Number(duLieu.tienCoc ?? 0);
      if (giaThue < 0 || tienCoc < 0) {
        return { ok: false, data: null, error: 'Giá thuê và tiền cọc không được âm.' };
      }

      const hd = new HopDongThue({
        maHD: String(duLieu.maHD).trim(),
        ngayBatDau: duLieu.ngayBatDau,
        ngayKetThuc: duLieu.ngayKetThuc,
        giaThue,
        tienCoc,
        banKyPDF: duLieu.banKyPDF || '',
        trangThai: 'Đang hiệu lực',
        maKhachThue: String(duLieu.maKhachThue).trim(),
        maPhong: String(duLieu.maPhong).trim()
      });

      const daTao = await HopDongThueDB.themHopDong(hd);
      await PhongTro.capNhatTrangThaiPhong(hd.maPhong, 'Đã thuê');
      return { ok: true, data: daTao, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể lập hợp đồng mới.' };
    }
  }

  static async kiemTraHieuLuc(maHD) {
    try {
      const hd = await HopDongThueDB.docHopDong(maHD);
      if (!hd) {
        return { ok: false, data: false, error: `Không tìm thấy hợp đồng ${maHD}.` };
      }
      const homNay = new Date();
      const ketThuc = new Date(hd.ngayKetThuc);
      const conHieuLuc = hd.trangThai !== 'Đã thanh lý' && ketThuc >= homNay;
      return { ok: true, data: conHieuLuc, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi kiểm tra hiệu lực hợp đồng.' };
    }
  }

  static async capNhatHopDong(maHD, duLieu = {}) {
    try {
      const hienTai = await HopDongThueDB.docHopDong(maHD);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy hợp đồng ${maHD}.` };
      }
      const trangThai = duLieu.trangThai ?? hienTai.trangThai;
      if (!TRANG_THAI_HD.includes(trangThai)) {
        return { ok: false, data: null, error: `Trạng thái hợp đồng không hợp lệ: ${trangThai}.` };
      }

      const hdMoi = new HopDongThue({
        ...hienTai,
        ...duLieu,
        maHD,
        trangThai
      });

      if (new Date(hdMoi.ngayKetThuc) <= new Date(hdMoi.ngayBatDau)) {
        return { ok: false, data: null, error: 'Ngày kết thúc hợp đồng phải lớn hơn ngày bắt đầu.' };
      }

      const daSua = await HopDongThueDB.capNhatHopDong(hdMoi);
      return { ok: true, data: daSua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể cập nhật hợp đồng.' };
    }
  }

  static async taiLenPDF(maHD, banKyPDF) {
    return await HopDongThue.capNhatHopDong(maHD, { banKyPDF: String(banKyPDF || '').trim() });
  }

  static async thanhLyHopDong(maHD) {
    try {
      const hienTai = await HopDongThueDB.docHopDong(maHD);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy hợp đồng ${maHD}.` };
      }
      if (hienTai.trangThai === 'Đã thanh lý') {
        return { ok: false, data: null, error: `Hợp đồng ${maHD} đã được thanh lý trước đó.` };
      }

      await HopDongThueDB.capNhatHopDong({
        ...hienTai,
        trangThai: 'Đã thanh lý'
      });
      await PhongTro.capNhatTrangThaiPhong(hienTai.maPhong, 'Trống');

      return {
        ok: true,
        data: {
          maHD: hienTai.maHD,
          trangThai: 'Đã thanh lý',
          maPhong: hienTai.maPhong
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể thanh lý hợp đồng.' };
    }
  }

  static async xoaHopDong(maHD) {
    try {
      const daXoa = await HopDongThueDB.xoaHopDong(maHD);
      if (!daXoa) {
        return { ok: false, data: null, error: `Không tìm thấy hợp đồng ${maHD}.` };
      }
      return { ok: true, data: daXoa, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể xóa hợp đồng.' };
    }
  }
}

module.exports = HopDongThue;
