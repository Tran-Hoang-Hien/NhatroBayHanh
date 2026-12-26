const PhongTroDB = require('../data/PhongTroDB');
const { chaySQL } = require('../data/db');

const TRANG_THAI_HOP_LE = ['Trống', 'Đã thuê', 'Có sự cố'];

class PhongTro {
  constructor(duLieu = {}) {
    this.maPhong = duLieu.maPhong || '';
    this.tenPhong = duLieu.tenPhong || '';
    this.tang = duLieu.tang || '';
    this.giaThue = Number(duLieu.giaThue || 0);
    this.trangThai = duLieu.trangThai || 'Trống';
    this.maChuTro = duLieu.maChuTro || 'CT001';
  }

  static async layDanhSach(boLoc = {}) {
    try {
      const ds = await PhongTroDB.docDanhSachPhong(boLoc);
      const ketQua = ds.map(function (item) {
        return {
          maPhong: item.maPhong,
          tenPhong: item.tenPhong,
          tang: item.tang,
          giaThue: Number(item.giaThue),
          trangThai: item.trangThai,
          maChuTro: item.maChuTro
        };
      });
      return { ok: true, data: ketQua, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async themPhong(duLieu) {
    try {
      const phong = new PhongTro(duLieu);
      if (!phong.maPhong || !phong.tenPhong || !phong.tang) {
        return { ok: false, data: null, error: 'Thieu thong tin phong bat buoc' };
      }
      if (TRANG_THAI_HOP_LE.indexOf(phong.trangThai) === -1) {
        return { ok: false, data: null, error: 'Trang thai phong khong hop le' };
      }
      if (!(phong.giaThue >= 0)) {
        return { ok: false, data: null, error: 'Gia thue phai la so khong am' };
      }

      // Giao dien gui maND (vd: CT001) -> doi sang maChuTro tuong ung
      const chuTroRows = await chaySQL(
        'SELECT "maChuTro" FROM "ChuTro" WHERE "maChuTro" = $1 OR "maND" = $1 LIMIT 1',
        [phong.maChuTro]
      );
      if (chuTroRows.length === 0) {
        return { ok: false, data: null, error: 'Khong tim thay chu tro ' + phong.maChuTro };
      }
      phong.maChuTro = chuTroRows[0].maChuTro;

      const daCo = await PhongTroDB.docPhongTro(phong.maPhong);
      if (daCo) {
        return { ok: false, data: null, error: 'Ma phong da ton tai' };
      }

      const taoMoi = await PhongTroDB.themPhong(phong);
      return {
        ok: true,
        data: {
          maPhong: taoMoi.maPhong,
          tenPhong: taoMoi.tenPhong,
          tang: taoMoi.tang,
          giaThue: Number(taoMoi.giaThue),
          trangThai: taoMoi.trangThai,
          maChuTro: taoMoi.maChuTro
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async capNhatPhong(maPhong, duLieu) {
    try {
      const cu = await PhongTroDB.docPhongTro(maPhong);
      if (!cu) {
        return { ok: false, data: null, error: 'Khong tim thay phong' };
      }

      const trangThaiMoi = duLieu.trangThai || cu.trangThai;
      if (TRANG_THAI_HOP_LE.indexOf(trangThaiMoi) === -1) {
        return { ok: false, data: null, error: 'Trang thai phong khong hop le' };
      }

      const phongMoi = new PhongTro({
        maPhong: maPhong,
        tenPhong: duLieu.tenPhong !== undefined ? duLieu.tenPhong : cu.tenPhong,
        tang: duLieu.tang !== undefined ? duLieu.tang : cu.tang,
        giaThue: duLieu.giaThue !== undefined ? duLieu.giaThue : cu.giaThue,
        trangThai: trangThaiMoi,
        maChuTro: cu.maChuTro
      });

      const sauSua = await PhongTroDB.capNhatPhong(phongMoi);
      return {
        ok: true,
        data: {
          maPhong: sauSua.maPhong,
          tenPhong: sauSua.tenPhong,
          tang: sauSua.tang,
          giaThue: Number(sauSua.giaThue),
          trangThai: sauSua.trangThai,
          maChuTro: sauSua.maChuTro
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async xoaPhong(maPhong) {
    try {
      const daXoa = await PhongTroDB.xoaPhong(maPhong);
      if (!daXoa) {
        return { ok: false, data: null, error: 'Khong tim thay phong de xoa' };
      }
      return { ok: true, data: { maPhong: daXoa.maPhong }, error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  static async capNhatTrangThaiPhong(maPhong, trangThai) {
    try {
      if (TRANG_THAI_HOP_LE.indexOf(trangThai) === -1) {
        return { ok: false, data: null, error: 'Trang thai phong khong hop le' };
      }
      const rows = await chaySQL(
        'UPDATE "PhongTro" SET "trangThai" = $2 WHERE "maPhong" = $1 RETURNING "maPhong", "trangThai"',
        [maPhong, trangThai]
      );
      if (rows.length === 0) {
        return { ok: false, data: null, error: 'Khong tim thay phong' };
      }
      return { ok: true, data: rows[0], error: null };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }

  // Ham ho tro dang nhap de server.js khong phai viet SQL
  static async dangNhap(duLieu) {
    try {
      const maND = (duLieu.maND || '').trim();
      const matKhau = duLieu.matKhau || '';
      const vaiTro = duLieu.vaiTro || '';

      const rows = await chaySQL(
        'SELECT "maND", "hoTen", "vaiTro" FROM "NguoiDung" WHERE "maND" = $1 AND "matKhau" = $2',
        [maND, matKhau]
      );

      if (rows.length === 0) {
        return { ok: false, data: null, error: 'Sai ma nguoi dung hoac mat khau' };
      }

      const user = rows[0];
      if (vaiTro && user.vaiTro !== vaiTro) {
        return { ok: false, data: null, error: 'Vai tro dang nhap khong khop' };
      }

      let maPhong = null;
      if (user.vaiTro === 'KhachThue') {
        const hdRows = await chaySQL(
          `SELECT hd."maPhong"
           FROM "HopDongThue" hd
           JOIN "KhachThue" kt ON hd."maKhachThue" = kt."maKhachThue"
           WHERE kt."maND" = $1 AND hd."trangThai" = 'Đang hiệu lực'
           LIMIT 1`,
          [user.maND]
        );
        if (hdRows.length > 0) {
          maPhong = hdRows[0].maPhong;
        }
      }

      return {
        ok: true,
        data: {
          maND: user.maND,
          hoTen: user.hoTen,
          vaiTro: user.vaiTro,
          maPhong: maPhong
        },
        error: null
      };
    } catch (err) {
      return { ok: false, data: null, error: err.message };
    }
  }
}

module.exports = PhongTro;
