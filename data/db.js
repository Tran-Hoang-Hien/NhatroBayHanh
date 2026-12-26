const { Pool } = require('pg');

const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 1500 }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || 'postgres',
        database: process.env.PGDATABASE || 'nhatro_bayhanh',
        connectionTimeoutMillis: 1500
      }
);

let dangDungCheDoDemo = false;

// Dữ liệu dự phòng tự kích hoạt khi máy chưa cài/bật PostgreSQL
const demoState = {
  users: [
    { maND: 'CT001', matKhau: '123456', hoTen: 'Chủ trọ (Bảy Hạnh)', soDienThoai: '0909123456', vaiTro: 'Chủ trọ', maPhong: null },
    { maND: 'KH001', matKhau: '123456', hoTen: 'Nguyễn Văn Minh', soDienThoai: '0912345678', vaiTro: 'Khách thuê', maPhong: 'P101' },
    { maND: 'KH002', matKhau: '123456', hoTen: 'Trần Thị Lan', soDienThoai: '0913456789', vaiTro: 'Khách thuê', maPhong: 'P201' },
    { maND: 'KH003', matKhau: '123456', hoTen: 'Lê Hoàng Nam', soDienThoai: '0914567890', vaiTro: 'Khách thuê', maPhong: 'P203' },
    { maND: 'KH004', matKhau: '123456', hoTen: 'Phạm Thu Hà', soDienThoai: '0915678901', vaiTro: 'Khách thuê', maPhong: 'P301' },
    { maND: 'KH005', matKhau: '123456', hoTen: 'Võ Minh Tuấn', soDienThoai: '0916789012', vaiTro: 'Khách thuê', maPhong: null }
  ],
  khachThues: [
    { maKhachThue: 'KH001', maND: 'KH001', hoTen: 'Nguyễn Văn Minh', soDienThoai: '0912345678', soCCCD: '079201001234', ngaySinh: '2001-05-12', diaChi: 'Quận 5, TP.HCM', soNguoiOCung: 1, maPhong: 'P101' },
    { maKhachThue: 'KH002', maND: 'KH002', hoTen: 'Trần Thị Lan', soDienThoai: '0913456789', soCCCD: '079202002345', ngaySinh: '2002-08-20', diaChi: 'Long An', soNguoiOCung: 0, maPhong: 'P201' },
    { maKhachThue: 'KH003', maND: 'KH003', hoTen: 'Lê Hoàng Nam', soDienThoai: '0914567890', soCCCD: '079200003456', ngaySinh: '2000-11-03', diaChi: 'Tiền Giang', soNguoiOCung: 1, maPhong: 'P203' },
    { maKhachThue: 'KH004', maND: 'KH004', hoTen: 'Phạm Thu Hà', soDienThoai: '0915678901', soCCCD: '079203004567', ngaySinh: '2003-02-14', diaChi: 'Đồng Nai', soNguoiOCung: 0, maPhong: 'P301' },
    { maKhachThue: 'KH005', maND: 'KH005', hoTen: 'Võ Minh Tuấn', soDienThoai: '0916789012', soCCCD: '079201005678', ngaySinh: '2001-09-25', diaChi: 'Bến Tre', soNguoiOCung: 2, maPhong: null }
  ],
  phongs: [
    { maPhong: 'P101', tenPhong: 'Phòng 101', tang: 'Tầng 1', giaThue: 2500000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P102', tenPhong: 'Phòng 102', tang: 'Tầng 1', giaThue: 2500000, trangThai: 'Trống', maChuTro: 'CT001' },
    { maPhong: 'P103', tenPhong: 'Phòng 103', tang: 'Tầng 1', giaThue: 2700000, trangThai: 'Có sự cố', maChuTro: 'CT001' },
    { maPhong: 'P104', tenPhong: 'Phòng 104', tang: 'Tầng 1', giaThue: 2500000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P105', tenPhong: 'Phòng 105', tang: 'Tầng 1', giaThue: 2600000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P106', tenPhong: 'Phòng 106', tang: 'Tầng 1', giaThue: 2600000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P107', tenPhong: 'Phòng 107', tang: 'Tầng 1', giaThue: 2700000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P108', tenPhong: 'Phòng 108', tang: 'Tầng 1', giaThue: 2700000, trangThai: 'Trống', maChuTro: 'CT001' },
    { maPhong: 'P201', tenPhong: 'Phòng 201', tang: 'Tầng 2', giaThue: 2800000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P202', tenPhong: 'Phòng 202', tang: 'Tầng 2', giaThue: 2800000, trangThai: 'Trống', maChuTro: 'CT001' },
    { maPhong: 'P203', tenPhong: 'Phòng 203', tang: 'Tầng 2', giaThue: 2800000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P204', tenPhong: 'Phòng 204', tang: 'Tầng 2', giaThue: 2800000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P205', tenPhong: 'Phòng 205', tang: 'Tầng 2', giaThue: 2800000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P206', tenPhong: 'Phòng 206', tang: 'Tầng 2', giaThue: 2900000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P207', tenPhong: 'Phòng 207', tang: 'Tầng 2', giaThue: 2900000, trangThai: 'Có sự cố', maChuTro: 'CT001' },
    { maPhong: 'P208', tenPhong: 'Phòng 208', tang: 'Tầng 2', giaThue: 2900000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P209', tenPhong: 'Phòng 209', tang: 'Tầng 2', giaThue: 2900000, trangThai: 'Trống', maChuTro: 'CT001' },
    { maPhong: 'P301', tenPhong: 'Phòng 301', tang: 'Tầng 3', giaThue: 3000000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P302', tenPhong: 'Phòng 302', tang: 'Tầng 3', giaThue: 3000000, trangThai: 'Trống', maChuTro: 'CT001' },
    { maPhong: 'P303', tenPhong: 'Phòng 303', tang: 'Tầng 3', giaThue: 3000000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P304', tenPhong: 'Phòng 304', tang: 'Tầng 3', giaThue: 3000000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P305', tenPhong: 'Phòng 305', tang: 'Tầng 3', giaThue: 3100000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P306', tenPhong: 'Phòng 306', tang: 'Tầng 3', giaThue: 3100000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P307', tenPhong: 'Phòng 307', tang: 'Tầng 3', giaThue: 3200000, trangThai: 'Đã thuê', maChuTro: 'CT001' },
    { maPhong: 'P308', tenPhong: 'Phòng 308', tang: 'Tầng 3', giaThue: 3200000, trangThai: 'Đã thuê', maChuTro: 'CT001' }
  ],
  hopDongs: [
    { maHD: 'HD001', ngayBatDau: '2026-07-01', ngayKetThuc: '2027-06-30', giaThue: 2500000, tienCoc: 2500000, banKyPDF: 'hopdong_P101_KH001.pdf', trangThai: 'Đang hiệu lực', maKhachThue: 'KH001', maPhong: 'P101' },
    { maHD: 'HD002', ngayBatDau: '2026-01-15', ngayKetThuc: '2027-01-15', giaThue: 2800000, tienCoc: 2800000, banKyPDF: 'hopdong_P201_KH002.pdf', trangThai: 'Sắp hết hạn', maKhachThue: 'KH002', maPhong: 'P201' },
    { maHD: 'HD003', ngayBatDau: '2026-03-01', ngayKetThuc: '2027-03-01', giaThue: 2800000, tienCoc: 2800000, banKyPDF: 'hopdong_P203_KH003.pdf', trangThai: 'Đang hiệu lực', maKhachThue: 'KH003', maPhong: 'P203' },
    { maHD: 'HD004', ngayBatDau: '2026-05-01', ngayKetThuc: '2027-05-01', giaThue: 3000000, tienCoc: 3000000, banKyPDF: 'hopdong_P301_KH004.pdf', trangThai: 'Đang hiệu lực', maKhachThue: 'KH004', maPhong: 'P301' },
    { maHD: 'HD005', ngayBatDau: '2025-06-01', ngayKetThuc: '2026-06-01', giaThue: 2500000, tienCoc: 2500000, banKyPDF: 'hopdong_P102_KH005.pdf', trangThai: 'Đã thanh lý', maKhachThue: 'KH005', maPhong: 'P102' }
  ],
  hoaDons: [
    { maHoaDon: 'HDN261201', kyHoaDon: '2026-12', dienCu: 980, dienMoi: 1020, nuocCu: 120, nuocMoi: 128, phiDichVu: 100000, khoanKhac: 0, tongHoaDon: 2860000, hinhThucTT: null, trangThai: 'Chưa thanh toán', maHD: 'HD001' },
    { maHoaDon: 'HDN261101', kyHoaDon: '2026-11', dienCu: 940, dienMoi: 980, nuocCu: 115, nuocMoi: 120, phiDichVu: 100000, khoanKhac: 0, tongHoaDon: 2715000, hinhThucTT: null, trangThai: 'Còn nợ', maHD: 'HD001' },
    { maHoaDon: 'HDN261001', kyHoaDon: '2026-10', dienCu: 905, dienMoi: 940, nuocCu: 110, nuocMoi: 115, phiDichVu: 100000, khoanKhac: 0, tongHoaDon: 2697500, hinhThucTT: 'Chuyển khoản', trangThai: 'Đã thanh toán', maHD: 'HD001' },
    { maHoaDon: 'HDN261202', kyHoaDon: '2026-12', dienCu: 500, dienMoi: 560, nuocCu: 80, nuocMoi: 86, phiDichVu: 100000, khoanKhac: 0, tongHoaDon: 3200000, hinhThucTT: 'Chuyển khoản', trangThai: 'Đã thanh toán', maHD: 'HD002' },
    { maHoaDon: 'HDN261203', kyHoaDon: '2026-12', dienCu: 410, dienMoi: 455, nuocCu: 60, nuocMoi: 65, phiDichVu: 100000, khoanKhac: 50000, tongHoaDon: 3182500, hinhThucTT: 'Tiền mặt', trangThai: 'Đã thanh toán', maHD: 'HD003' },
    { maHoaDon: 'HDN261204', kyHoaDon: '2026-12', dienCu: 300, dienMoi: 350, nuocCu: 45, nuocMoi: 50, phiDichVu: 100000, khoanKhac: 0, tongHoaDon: 3350000, hinhThucTT: null, trangThai: 'Chưa thanh toán', maHD: 'HD004' }
  ],
  baoCaos: [
    { maBaoCao: 'BC2612', kyBaoCao: '2026-12', chiPhiSuaSuCo: 450000 },
    { maBaoCao: 'BC2611', kyBaoCao: '2026-11', chiPhiSuaSuCo: 200000 },
    { maBaoCao: 'BC2610', kyBaoCao: '2026-10', chiPhiSuaSuCo: 150000 }
  ],
  suCos: [
    { maSuCo: 'SC001', moTa: 'Máy lạnh phòng 103 chảy nước và kém lạnh', ngayBao: '2026-12-20', trangThai: 'Đang xử lý', chiPhiSuaChua: 300000, maPhong: 'P103', maKhachThue: 'KH001' },
    { maSuCo: 'SC002', moTa: 'Vòi nước bồn rửa mặt bị rỉ nước nhẹ', ngayBao: '2026-12-22', trangThai: 'Chờ xử lý', chiPhiSuaChua: 0, maPhong: 'P101', maKhachThue: 'KH001' },
    { maSuCo: 'SC003', moTa: 'Bóng đèn hành lang tầng 2 bị cháy', ngayBao: '2026-12-10', trangThai: 'Hoàn thành', chiPhiSuaChua: 150000, maPhong: 'P207', maKhachThue: 'KH002' }
  ]
};

function boSungSuCo(sc) {
  const p = demoState.phongs.find((x) => x.maPhong === sc.maPhong) || {};
  const kt = demoState.khachThues.find((x) => x.maKhachThue === sc.maKhachThue) || {};
  return {
    ...sc,
    tenPhong: p.tenPhong || sc.maPhong,
    maND: kt.maND || sc.maKhachThue,
    hoTen: kt.hoTen || sc.maKhachThue
  };
}

function boSungHD(hd) {
  const p = demoState.phongs.find((x) => x.maPhong === hd.maPhong) || {};
  const kt = demoState.khachThues.find((x) => x.maKhachThue === hd.maKhachThue) || {};
  return { ...hd, tenPhong: p.tenPhong || hd.maPhong, tang: p.tang || '', maND: kt.maND || hd.maKhachThue, hoTen: kt.hoTen || hd.maKhachThue };
}

function boSungHoaDon(h) {
  const hd = demoState.hopDongs.find((x) => x.maHD === h.maHD) || {};
  const p = demoState.phongs.find((x) => x.maPhong === hd.maPhong) || {};
  const kt = demoState.khachThues.find((x) => x.maKhachThue === hd.maKhachThue) || {};
  return {
    ...h,
    maPhong: hd.maPhong || null,
    maKhachThue: hd.maKhachThue || null,
    giaThue: hd.giaThue || p.giaThue || 0,
    tenPhong: p.tenPhong || hd.maPhong || null,
    maND: kt.maND || hd.maKhachThue || null,
    hoTen: kt.hoTen || hd.maKhachThue || null
  };
}

function chaySQLDemo(sql, params = []) {
  const s = sql.trim();

  if (s.includes('FROM "NguoiDung" nd') && s.includes('nd."matKhau" = $2')) {
    return demoState.users.filter((u) => u.maND === params[0] && u.matKhau === params[1] && (!params[2] || u.vaiTro === params[2]));
  }
  if (s.startsWith('INSERT INTO "NguoiDung"')) {
    if (demoState.users.some((x) => x.maND.toLowerCase() === String(params[0]).toLowerCase())) {
      throw new Error(`Mã người dùng "${params[0]}" đã tồn tại.`);
    }
    const u = { maND: params[0], matKhau: params[1], hoTen: params[2], soDienThoai: params[3], vaiTro: params[4], maPhong: null };
    demoState.users.push(u);
    return [u];
  }
  if (s.startsWith('UPDATE "NguoiDung"')) {
    const u = demoState.users.find((x) => x.maND === params[0]);
    if (u) {
      u.hoTen = params[1];
      u.soDienThoai = params[2];
    }
    const kt = demoState.khachThues.find((x) => x.maND === params[0]);
    if (kt) {
      kt.hoTen = params[1];
      kt.soDienThoai = params[2];
    }
    return u ? [u] : [];
  }
  if (s.startsWith('INSERT INTO "KhachThue"')) {
    const u = demoState.users.find((x) => x.maND === params[1]) || {};
    const kt = {
      maKhachThue: params[0], maND: params[1], hoTen: u.hoTen || '', soDienThoai: u.soDienThoai || '',
      soCCCD: params[2], ngaySinh: params[3], diaChi: params[4], soNguoiOCung: Number(params[5] || 0), maPhong: null
    };
    demoState.khachThues.push(kt);
    return [kt];
  }
  if (s.startsWith('UPDATE "KhachThue"')) {
    const kt = demoState.khachThues.find((x) => x.maND === params[0] || x.maKhachThue === params[0]);
    if (!kt) return [];
    Object.assign(kt, { soCCCD: params[1], ngaySinh: params[2], diaChi: params[3], soNguoiOCung: Number(params[4] || 0) });
    return [kt];
  }
  if (s.includes('FROM "KhachThue" kt') && s.includes('WHERE kt."maND" = $1')) {
    return demoState.khachThues.filter((k) => k.maND === params[0] || k.maKhachThue === params[0]);
  }
  if (s.includes('FROM "KhachThue" kt')) {
    return demoState.khachThues;
  }

  if (s.startsWith('INSERT INTO "SuCo"')) {
    const sc = { maSuCo: params[0], moTa: params[1], ngayBao: params[2], trangThai: params[3], chiPhiSuaChua: Number(params[4] || 0), maPhong: params[5], maKhachThue: params[6] };
    demoState.suCos.unshift(sc);
    return [boSungSuCo(sc)];
  }
  if (s.startsWith('UPDATE "SuCo"')) {
    const sc = demoState.suCos.find((x) => x.maSuCo === params[0]);
    if (!sc) return [];
    Object.assign(sc, { moTa: params[1], trangThai: params[2], chiPhiSuaChua: Number(params[3] || 0) });
    return [boSungSuCo(sc)];
  }
  if (s.includes('FROM "SuCo" sc') && s.includes('WHERE sc."maSuCo" = $1')) {
    return demoState.suCos.filter((x) => x.maSuCo === params[0]).map(boSungSuCo);
  }
  if (s.includes('FROM "SuCo" sc')) {
    let list = demoState.suCos.map(boSungSuCo);
    for (const p of params) {
      if (['Chờ xử lý', 'Đang xử lý', 'Hoàn thành'].includes(p)) {
        list = list.filter((x) => x.trangThai === p);
      } else if (typeof p === 'string' && p.startsWith('P')) {
        list = list.filter((x) => x.maPhong === p);
      } else if (typeof p === 'string' && p) {
        list = list.filter((x) => x.maND === p || x.maKhachThue === p);
      }
    }
    return list;
  }

  if (s.startsWith('INSERT INTO "PhongTro"')) {
    if (demoState.phongs.some((x) => x.maPhong.toLowerCase() === String(params[0]).toLowerCase())) {
      throw new Error(`Mã phòng "${params[0]}" đã tồn tại.`);
    }
    const p = { maPhong: params[0], tenPhong: params[1], tang: params[2], giaThue: params[3], trangThai: params[4], maChuTro: params[5] };
    demoState.phongs.push(p);
    return [p];
  }
  if (s.startsWith('UPDATE "PhongTro"')) {
    const p = demoState.phongs.find((x) => x.maPhong === params[0]);
    if (!p) return [];
    Object.assign(p, { tenPhong: params[1], tang: params[2], giaThue: params[3], trangThai: params[4] });
    return [p];
  }
  if (s.startsWith('DELETE FROM "PhongTro"')) {
    const i = demoState.phongs.findIndex((x) => x.maPhong === params[0]);
    if (i === -1) return [];
    return [{ maPhong: demoState.phongs.splice(i, 1)[0].maPhong }];
  }
  if (s.includes('FROM "PhongTro"') && s.includes('WHERE "maPhong" = $1')) {
    return demoState.phongs.filter((x) => x.maPhong === params[0]);
  }
  if (s.includes('FROM "PhongTro"')) {
    let list = [...demoState.phongs];
    for (const p of params) {
      if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
        const q = p.slice(1, -1).toLowerCase();
        list = list.filter((x) => x.tenPhong.toLowerCase().includes(q) || x.maPhong.toLowerCase().includes(q));
      } else if (['Trống', 'Đã thuê', 'Có sự cố'].includes(p)) {
        list = list.filter((x) => x.trangThai === p);
      }
    }
    return list;
  }

  if (s.startsWith('INSERT INTO "HopDongThue"')) {
    const hd = { maHD: params[0], ngayBatDau: params[1], ngayKetThuc: params[2], giaThue: params[3], tienCoc: params[4], banKyPDF: params[5], trangThai: params[6], maKhachThue: params[7], maPhong: params[8] };
    demoState.hopDongs.push(hd);
    return [boSungHD(hd)];
  }
  if (s.startsWith('UPDATE "HopDongThue"')) {
    const hd = demoState.hopDongs.find((x) => x.maHD === params[0]);
    if (!hd) return [];
    Object.assign(hd, { ngayBatDau: params[1], ngayKetThuc: params[2], giaThue: params[3], tienCoc: params[4], banKyPDF: params[5], trangThai: params[6] });
    return [boSungHD(hd)];
  }
  if (s.startsWith('DELETE FROM "HopDongThue"')) {
    const i = demoState.hopDongs.findIndex((x) => x.maHD === params[0]);
    if (i === -1) return [];
    return [{ maHD: demoState.hopDongs.splice(i, 1)[0].maHD }];
  }
  if (s.includes('COALESCE(hd."giaThue"')) {
    const hd = demoState.hopDongs.find((x) => x.maHD === params[0]);
    return [{ giaThue: hd ? hd.giaThue : 2500000 }];
  }
  if (s.includes('FROM "HopDongThue" hd') && s.includes('WHERE hd."maHD" = $1')) {
    return demoState.hopDongs.filter((x) => x.maHD === params[0]).map(boSungHD);
  }
  if (s.includes('FROM "HopDongThue" hd')) {
    let list = demoState.hopDongs.map(boSungHD);
    for (const p of params) {
      if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
        const q = p.slice(1, -1).toLowerCase();
        list = list.filter((x) => x.maHD.toLowerCase().includes(q) || x.tenPhong.toLowerCase().includes(q) || x.hoTen.toLowerCase().includes(q));
      } else if (['Đang hiệu lực', 'Sắp hết hạn', 'Đã thanh lý'].includes(p)) {
        list = list.filter((x) => x.trangThai === p);
      } else if (typeof p === 'string' && p) {
        list = list.filter((x) => x.maND === p || x.maKhachThue === p);
      }
    }
    return list;
  }

  if (s.includes('FROM "BaoCao"')) {
    const ky = params[0];
    const tongChiPhiSC = demoState.suCos
      .filter((sc) => !ky || String(sc.ngayBao || '').startsWith(ky))
      .reduce((acc, sc) => acc + Number(sc.chiPhiSuaChua || 0), 0);
    const saved = demoState.baoCaos.find((b) => b.kyBaoCao === ky);
    if (saved) {
      return [{ ...saved, chiPhiSuaSuCo: tongChiPhiSC || saved.chiPhiSuaSuCo }];
    }
    return [{ maBaoCao: 'BC_' + (ky || 'ALL'), kyBaoCao: ky || '', chiPhiSuaSuCo: tongChiPhiSC }];
  }
  if (s.includes('SUM("tongHoaDon")')) {
    const list = params.length ? demoState.hoaDons.filter((h) => h.kyHoaDon === params[0]) : demoState.hoaDons;
    return [{
      doanhThuThang: list.reduce((a, b) => a + b.tongHoaDon, 0),
      daThuThangNay: list.filter((b) => b.trangThai === 'Đã thanh toán').reduce((a, b) => a + b.tongHoaDon, 0),
      tongTienNo: list.filter((b) => b.trangThai !== 'Đã thanh toán').reduce((a, b) => a + b.tongHoaDon, 0)
    }];
  }

  if (s.startsWith('INSERT INTO "HoaDon"')) {
    const h = { maHoaDon: params[0], kyHoaDon: params[1], dienCu: params[2], dienMoi: params[3], nuocCu: params[4], nuocMoi: params[5], phiDichVu: params[6], khoanKhac: params[7], tongHoaDon: params[8], hinhThucTT: params[9], trangThai: params[10], maHD: params[11] };
    demoState.hoaDons.push(h);
    return [boSungHoaDon(h)];
  }
  if (s.startsWith('UPDATE "HoaDon"')) {
    const h = demoState.hoaDons.find((x) => x.maHoaDon === params[0]);
    if (!h) return [];
    Object.assign(h, { kyHoaDon: params[1], dienCu: params[2], dienMoi: params[3], nuocCu: params[4], nuocMoi: params[5], phiDichVu: params[6], khoanKhac: params[7], tongHoaDon: params[8], hinhThucTT: params[9], trangThai: params[10], maHD: params[11] });
    return [boSungHoaDon(h)];
  }
  if (s.startsWith('DELETE FROM "HoaDon"')) {
    const i = demoState.hoaDons.findIndex((x) => x.maHoaDon === params[0]);
    if (i === -1) return [];
    return [{ maHoaDon: demoState.hoaDons.splice(i, 1)[0].maHoaDon }];
  }
  if (s.includes('FROM "HoaDon" h') && s.includes('WHERE h."maHoaDon" = $1')) {
    return demoState.hoaDons.filter((x) => x.maHoaDon === params[0]).map(boSungHoaDon);
  }
  if (s.includes('FROM "HoaDon" h')) {
    let list = demoState.hoaDons.map(boSungHoaDon);
    for (const p of params) {
      if (typeof p === 'string' && /^\d{4}-\d{2}$/.test(p)) {
        list = list.filter((x) => x.kyHoaDon === p);
      } else if (['Chưa thanh toán', 'Đã thanh toán', 'Còn nợ'].includes(p)) {
        list = list.filter((x) => x.trangThai === p);
      } else if (typeof p === 'string' && p) {
        list = list.filter((x) => x.maND === p || x.maKhachThue === p);
      }
    }
    return list;
  }

  return [];
}

async function chaySQL(sql, params = []) {
  if (dangDungCheDoDemo || process.env.DEMO_MODE === '1') {
    return chaySQLDemo(sql, params);
  }
  try {
    const result = await pool.query(sql, params);
    return result.rows;
  } catch (err) {
    const code = err && (err.code || (err.errors && err.errors[0] && err.errors[0].code));
    if (
      code === 'ECONNREFUSED' ||
      code === 'ENOTFOUND' ||
      code === '3D000' ||
      code === '28P01' ||
      (err && /connect|timeout|ECONNREFUSED|does not exist/i.test(String(err.message || '')))
    ) {
      if (!dangDungCheDoDemo) {
        dangDungCheDoDemo = true;
        console.warn('[DB] Không kết nối được PostgreSQL → tự động chuyển sang dữ liệu mẫu 25 phòng để chạy demo.');
      }
      return chaySQLDemo(sql, params);
    }
    throw err;
  }
}

module.exports = { pool, chaySQL };
