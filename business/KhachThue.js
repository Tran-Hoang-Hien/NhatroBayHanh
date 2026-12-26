const KhachThueDB = require('../data/KhachThueDB');

class KhachThue {
  constructor(duLieu = {}) {
    this.maKhachThue = duLieu.maKhachThue ?? null;
    this.maND = duLieu.maND ?? null;
    this.hoTen = duLieu.hoTen ?? '';
    this.soDienThoai = duLieu.soDienThoai ?? '';
    this.diaChi = duLieu.diaChi ?? '';
    this.soNguoiOCung = Number(duLieu.soNguoiOCung ?? 0);
  }

  static async dangNhap(maND, matKhau, vaiTro) {
    try {
      if (!maND || !matKhau) {
        return { ok: false, data: null, error: 'Vui lòng nhập đầy đủ mã người dùng và mật khẩu.' };
      }
      const user = await KhachThueDB.xacThucDangNhap(
        String(maND).trim(),
        String(matKhau),
        vaiTro ? String(vaiTro).trim() : null
      );
      if (!user) {
        return { ok: false, data: null, error: 'Sai mã người dùng, mật khẩu hoặc vai trò.' };
      }
      return { ok: true, data: user, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Lỗi xác thực đăng nhập.' };
    }
  }

  static async layThongTinKhach(maND) {
    try {
      if (!maND) {
        return { ok: false, data: null, error: 'Thiếu mã người dùng.' };
      }
      const kt = await KhachThueDB.docKhachThue(String(maND).trim());
      if (!kt) {
        return { ok: false, data: null, error: `Không tìm thấy khách thuê ${maND}.` };
      }
      return { ok: true, data: kt, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể đọc thông tin khách thuê.' };
    }
  }

  static async layDanhSachKhach() {
    try {
      const ds = await KhachThueDB.docDanhSachKhachThue();
      return { ok: true, data: ds, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể đọc danh sách khách thuê.' };
    }
  }

  static async themKhachThue(duLieu = {}) {
    try {
      if (!duLieu.maND || !duLieu.hoTen) {
        return { ok: false, data: null, error: 'Vui lòng nhập đầy đủ mã khách thuê và họ tên.' };
      }
      if (duLieu.matKhau !== undefined && String(duLieu.matKhau).length < 4) {
        return { ok: false, data: null, error: 'Mật khẩu phải có ít nhất 4 ký tự.' };
      }
      const daTao = await KhachThueDB.themKhachThue({
        maKhachThue: String(duLieu.maKhachThue || duLieu.maND).trim(),
        maND: String(duLieu.maND).trim(),
        matKhau: duLieu.matKhau || '123456',
        hoTen: String(duLieu.hoTen).trim(),
        soDienThoai: String(duLieu.soDienThoai || '').trim(),
        soCCCD: String(duLieu.soCCCD || '').trim(),
        ngaySinh: duLieu.ngaySinh || null,
        diaChi: String(duLieu.diaChi || '').trim(),
        soNguoiOCung: Math.max(0, Number(duLieu.soNguoiOCung || 0))
      });
      return { ok: true, data: daTao, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể thêm khách thuê.' };
    }
  }

  static async dangKy(duLieu = {}) {
    try {
      const maND = String(duLieu.maND || '').trim();
      const hoTen = String(duLieu.hoTen || '').trim();
      const matKhau = String(duLieu.matKhau || '');
      if (!maND || !hoTen || !matKhau) {
        return { ok: false, data: null, error: 'Vui lòng nhập đầy đủ mã đăng nhập, họ tên và mật khẩu.' };
      }
      if (matKhau.length < 4) {
        return { ok: false, data: null, error: 'Mật khẩu phải có từ 4 ký tự trở lên.' };
      }
      const kq = await KhachThue.themKhachThue({
        maND,
        maKhachThue: maND,
        hoTen,
        matKhau,
        soDienThoai: duLieu.soDienThoai || '',
        soCCCD: duLieu.soCCCD || '',
        diaChi: duLieu.diaChi || '',
        soNguoiOCung: 0
      });
      if (!kq.ok) return kq;
      return {
        ok: true,
        data: {
          maND: kq.data.maND,
          hoTen: kq.data.hoTen,
          vaiTro: 'Khách thuê',
          maPhong: kq.data.maPhong || null
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Đăng ký tài khoản thất bại.' };
    }
  }

  static async capNhatThongTin(maND, duLieu = {}) {
    try {
      if (!maND) {
        return { ok: false, data: null, error: 'Thiếu mã người dùng.' };
      }
      const hienTai = await KhachThueDB.docKhachThue(String(maND).trim());
      if (!hienTai) {
        return { ok: false, data: null, error: `Không tìm thấy khách thuê ${maND}.` };
      }
      const daCapNhat = await KhachThueDB.capNhatKhachThue({
        maND: hienTai.maND,
        hoTen: duLieu.hoTen !== undefined ? String(duLieu.hoTen).trim() : hienTai.hoTen,
        soDienThoai: duLieu.soDienThoai !== undefined ? String(duLieu.soDienThoai).trim() : hienTai.soDienThoai,
        soCCCD: duLieu.soCCCD !== undefined ? String(duLieu.soCCCD).trim() : hienTai.soCCCD,
        ngaySinh: duLieu.ngaySinh !== undefined ? (duLieu.ngaySinh || null) : hienTai.ngaySinh,
        diaChi: duLieu.diaChi !== undefined ? String(duLieu.diaChi).trim() : hienTai.diaChi,
        soNguoiOCung: duLieu.soNguoiOCung !== undefined ? Math.max(0, Number(duLieu.soNguoiOCung || 0)) : hienTai.soNguoiOCung
      });
      return { ok: true, data: daCapNhat, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message || 'Không thể cập nhật thông tin khách thuê.' };
    }
  }
}

module.exports = KhachThue;
