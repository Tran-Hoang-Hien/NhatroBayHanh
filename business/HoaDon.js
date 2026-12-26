const HoaDonDB = require('../data/HoaDonDB');

const GIA_DIEN_MAC_DINH = 3500;
const GIA_NUOC_MAC_DINH = 15000;
const TRANG_THAI_HOP_LE = ['Chưa thanh toán', 'Đã thanh toán', 'Còn nợ'];
const HINH_THUC_TT_HOP_LE = ['Tiền mặt', 'Chuyển khoản'];

class HoaDon {
  constructor(duLieu = {}) {
    this.maHoaDon = duLieu.maHoaDon ?? null;
    this.kyHoaDon = duLieu.kyHoaDon ?? '';
    this.dienCu = Number(duLieu.dienCu ?? 0);
    this.dienMoi = Number(duLieu.dienMoi ?? 0);
    this.nuocCu = Number(duLieu.nuocCu ?? 0);
    this.nuocMoi = Number(duLieu.nuocMoi ?? 0);
    this.phiDichVu = Number(duLieu.phiDichVu ?? 0);
    this.khoanKhac = Number(duLieu.khoanKhac ?? 0);
    this.tongHoaDon = Number(duLieu.tongHoaDon ?? 0);
    this.hinhThucTT = duLieu.hinhThucTT ?? null;
    this.trangThai = duLieu.trangThai || 'Chưa thanh toán';
    this.maHD = duLieu.maHD ?? null;
  }

  tinhTienDienNuoc(giaDien = GIA_DIEN_MAC_DINH, giaNuoc = GIA_NUOC_MAC_DINH) {
    const soDien = Math.max(0, Number(this.dienMoi) - Number(this.dienCu));
    const soNuoc = Math.max(0, Number(this.nuocMoi) - Number(this.nuocCu));
    return soDien * Number(giaDien) + soNuoc * Number(giaNuoc);
  }

  tinhTongHoaDon(
    giaPhong = 0,
    giaDien = GIA_DIEN_MAC_DINH,
    giaNuoc = GIA_NUOC_MAC_DINH
  ) {
    const tienDienNuoc = this.tinhTienDienNuoc(giaDien, giaNuoc);
    this.tongHoaDon =
      Number(giaPhong) +
      tienDienNuoc +
      Number(this.phiDichVu || 0) +
      Number(this.khoanKhac || 0);
    return this.tongHoaDon;
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await HoaDonDB.docDanhSachHoaDon(boLoc);
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi đọc danh sách hóa đơn' };
    }
  }

  static async themHoaDon(duLieu = {}) {
    try {
      if (!duLieu.maHoaDon || !duLieu.kyHoaDon || !duLieu.maHD) {
        return {
          ok: false,
          data: null,
          error: 'Thiếu thông tin bắt buộc (maHoaDon, kyHoaDon, maHD).'
        };
      }

      const dienCu = Number(duLieu.dienCu ?? 0);
      const dienMoi = Number(duLieu.dienMoi ?? 0);
      const nuocCu = Number(duLieu.nuocCu ?? 0);
      const nuocMoi = Number(duLieu.nuocMoi ?? 0);
      const phiDichVu = Number(duLieu.phiDichVu ?? 0);
      const khoanKhac = Number(duLieu.khoanKhac ?? 0);

      if (dienMoi < dienCu) {
        return { ok: false, data: null, error: 'Chỉ số điện mới phải lớn hơn hoặc bằng chỉ số điện cũ.' };
      }
      if (nuocMoi < nuocCu) {
        return { ok: false, data: null, error: 'Chỉ số nước mới phải lớn hơn hoặc bằng chỉ số nước cũ.' };
      }
      if (phiDichVu < 0 || khoanKhac < 0) {
        return { ok: false, data: null, error: 'Phí dịch vụ và khoản khác không được âm.' };
      }

      const hoaDon = new HoaDon({
        maHoaDon: String(duLieu.maHoaDon).trim(),
        kyHoaDon: String(duLieu.kyHoaDon).trim(),
        dienCu,
        dienMoi,
        nuocCu,
        nuocMoi,
        phiDichVu,
        khoanKhac,
        hinhThucTT: duLieu.hinhThucTT ?? null,
        trangThai: duLieu.trangThai && TRANG_THAI_HOP_LE.includes(duLieu.trangThai)
          ? duLieu.trangThai
          : 'Chưa thanh toán',
        maHD: String(duLieu.maHD).trim()
      });

      const giaPhong = duLieu.giaPhong !== undefined
        ? Number(duLieu.giaPhong)
        : await HoaDonDB.docGiaPhongTheoHD(hoaDon.maHD);
      const giaDien = duLieu.giaDien !== undefined ? Number(duLieu.giaDien) : GIA_DIEN_MAC_DINH;
      const giaNuoc = duLieu.giaNuoc !== undefined ? Number(duLieu.giaNuoc) : GIA_NUOC_MAC_DINH;

      hoaDon.tinhTongHoaDon(giaPhong, giaDien, giaNuoc);

      const ketQua = await HoaDonDB.themHoaDon(hoaDon);
      return { ok: true, data: ketQua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể thêm hóa đơn.' };
    }
  }

  static async capNhatHoaDon(maHoaDon, duLieu = {}) {
    try {
      if (!maHoaDon) {
        return { ok: false, data: null, error: 'Thiếu mã hóa đơn cần cập nhật.' };
      }
      const hienTai = await HoaDonDB.docHoaDon(maHoaDon);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy hóa đơn ${maHoaDon}.` };
      }

      const trangThaiMoi = duLieu.trangThai ?? hienTai.trangThai;
      if (!TRANG_THAI_HOP_LE.includes(trangThaiMoi)) {
        return { ok: false, data: null, error: `Trạng thái hóa đơn không hợp lệ: ${trangThaiMoi}.` };
      }

      const hinhThucMoi = duLieu.hinhThucTT !== undefined ? duLieu.hinhThucTT : hienTai.hinhThucTT;
      if (hinhThucMoi !== null && hinhThucMoi !== '' && !HINH_THUC_TT_HOP_LE.includes(hinhThucMoi)) {
        return { ok: false, data: null, error: `Hình thức thanh toán không hợp lệ: ${hinhThucMoi}.` };
      }

      const hoaDon = new HoaDon({
        ...hienTai,
        ...duLieu,
        maHoaDon,
        trangThai: trangThaiMoi,
        hinhThucTT: hinhThucMoi || null
      });

      if (hoaDon.dienMoi < hoaDon.dienCu) {
        return { ok: false, data: null, error: 'Chỉ số điện mới phải lớn hơn hoặc bằng chỉ số điện cũ.' };
      }
      if (hoaDon.nuocMoi < hoaDon.nuocCu) {
        return { ok: false, data: null, error: 'Chỉ số nước mới phải lớn hơn hoặc bằng chỉ số nước cũ.' };
      }
      if (hoaDon.phiDichVu < 0 || hoaDon.khoanKhac < 0) {
        return { ok: false, data: null, error: 'Phí dịch vụ và khoản khác không được âm.' };
      }

      if (duLieu.tongHoaDon === undefined) {
        const giaPhong = duLieu.giaPhong !== undefined
          ? Number(duLieu.giaPhong)
          : (hienTai.giaThue ?? await HoaDonDB.docGiaPhongTheoHD(hoaDon.maHD));
        const giaDien = duLieu.giaDien !== undefined ? Number(duLieu.giaDien) : GIA_DIEN_MAC_DINH;
        const giaNuoc = duLieu.giaNuoc !== undefined ? Number(duLieu.giaNuoc) : GIA_NUOC_MAC_DINH;
        hoaDon.tinhTongHoaDon(giaPhong, giaDien, giaNuoc);
      }

      const daCapNhat = await HoaDonDB.capNhatHoaDon(hoaDon);
      return { ok: true, data: daCapNhat, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể cập nhật hóa đơn.' };
    }
  }

  static async thanhToan(maHoaDon, hinhThucTT) {
    try {
      if (!maHoaDon) {
        return { ok: false, data: null, error: 'Thiếu mã hóa đơn cần thanh toán.' };
      }
      if (!HINH_THUC_TT_HOP_LE.includes(hinhThucTT)) {
        return {
          ok: false,
          data: null,
          error: 'Hình thức thanh toán phải là "Tiền mặt" hoặc "Chuyển khoản".'
        };
      }

      const hienTai = await HoaDonDB.docHoaDon(maHoaDon);
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy hóa đơn ${maHoaDon}.` };
      }
      if (hienTai.trangThai === 'Đã thanh toán') {
        return { ok: false, data: null, error: `Hóa đơn ${maHoaDon} đã được thanh toán trước đó.` };
      }

      const capNhat = await HoaDonDB.capNhatHoaDon({
        ...hienTai,
        hinhThucTT,
        trangThai: 'Đã thanh toán'
      });

      return {
        ok: true,
        data: {
          maHoaDon: capNhat.maHoaDon,
          trangThai: 'Đã thanh toán',
          hinhThucTT: capNhat.hinhThucTT
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi khi xác nhận thanh toán hóa đơn.' };
    }
  }

  static async xoaHoaDon(maHoaDon) {
    try {
      if (!maHoaDon) {
        return { ok: false, data: null, error: 'Thiếu mã hóa đơn cần xóa.' };
      }
      const daXoa = await HoaDonDB.xoaHoaDon(maHoaDon);
      if (!daXoa) {
        return { ok: false, data: null, error: `Không tìm thấy hóa đơn ${maHoaDon}.` };
      }
      return { ok: true, data: daXoa, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể xóa hóa đơn.' };
    }
  }
}

module.exports = HoaDon;
