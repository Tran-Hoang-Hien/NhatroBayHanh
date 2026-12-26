const path = require('path');
const express = require('express');
const PhongTro = require('./business/PhongTro');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/ui', express.static(path.join(__dirname, 'ui')));

function layModuleAnToan(duongDan) {
  try {
    return require(duongDan);
  } catch (err) {
    return null;
  }
}

// 1. Dang nhap
app.post('/api/dang-nhap', async function (req, res) {
  const ketQua = await PhongTro.dangNhap(req.body || {});
  res.status(ketQua.ok ? 200 : 401).json(ketQua);
});

// 2. Danh sach phong
app.get('/api/phong', async function (req, res) {
  const ketQua = await PhongTro.layDanhSach({
    tenPhong: req.query.tenPhong || '',
    trangThai: req.query.trangThai || 'Tất cả'
  });
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 3. Them phong
app.post('/api/phong', async function (req, res) {
  const ketQua = await PhongTro.themPhong(req.body || {});
  res.status(ketQua.ok ? 201 : 400).json(ketQua);
});

// 4. Sua phong
app.put('/api/phong/:maPhong', async function (req, res) {
  const ketQua = await PhongTro.capNhatPhong(req.params.maPhong, req.body || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 5. Xoa phong
app.delete('/api/phong/:maPhong', async function (req, res) {
  const ketQua = await PhongTro.xoaPhong(req.params.maPhong);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 6. Danh sach hop dong (Nguoi B)
app.get('/api/hop-dong', async function (req, res) {
  const HopDongThue = layModuleAnToan('./business/HopDongThue');
  if (!HopDongThue || typeof HopDongThue.layDanhSach !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HopDongThue' });
  }
  const ketQua = await HopDongThue.layDanhSach(req.query || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 7. Lap hop dong (Nguoi B)
app.post('/api/hop-dong', async function (req, res) {
  const HopDongThue = layModuleAnToan('./business/HopDongThue');
  if (!HopDongThue || typeof HopDongThue.lapHopDong !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HopDongThue' });
  }
  const ketQua = await HopDongThue.lapHopDong(req.body || {});
  res.status(ketQua.ok ? 201 : 400).json(ketQua);
});

// 8. Cap nhat hop dong (Nguoi B)
app.put('/api/hop-dong/:maHD', async function (req, res) {
  const HopDongThue = layModuleAnToan('./business/HopDongThue');
  if (!HopDongThue || typeof HopDongThue.capNhatHopDong !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HopDongThue' });
  }
  const ketQua = await HopDongThue.capNhatHopDong(req.params.maHD, req.body || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 9. Thanh ly hop dong (Nguoi B / C)
app.patch('/api/hop-dong/:maHD/thanh-ly', async function (req, res) {
  const HopDongThue = layModuleAnToan('./business/HopDongThue');
  if (!HopDongThue || typeof HopDongThue.thanhLyHopDong !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HopDongThue' });
  }
  const ketQua = await HopDongThue.thanhLyHopDong(req.params.maHD);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 10. Danh sach hoa don (Nguoi D)
app.get('/api/hoa-don', async function (req, res) {
  const HoaDon = layModuleAnToan('./business/HoaDon');
  if (!HoaDon || typeof HoaDon.layDanhSach !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HoaDon' });
  }
  const ketQua = await HoaDon.layDanhSach(req.query || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 11. Them hoa don (Nguoi D)
app.post('/api/hoa-don', async function (req, res) {
  const HoaDon = layModuleAnToan('./business/HoaDon');
  if (!HoaDon || typeof HoaDon.themHoaDon !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HoaDon' });
  }
  const ketQua = await HoaDon.themHoaDon(req.body || {});
  res.status(ketQua.ok ? 201 : 400).json(ketQua);
});

// 12. Thanh toan hoa don (Nguoi D)
app.patch('/api/hoa-don/:maHoaDon/thanh-toan', async function (req, res) {
  const HoaDon = layModuleAnToan('./business/HoaDon');
  if (!HoaDon || typeof HoaDon.thanhToan !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module HoaDon' });
  }
  const hinhThucTT = (req.body && req.body.hinhThucTT) || 'Tiền mặt';
  const ketQua = await HoaDon.thanhToan(req.params.maHoaDon, hinhThucTT);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 13. Bao cao doanh thu & cong no (Nguoi D)
app.get('/api/bao-cao', async function (req, res) {
  const BaoCao = layModuleAnToan('./business/BaoCao');
  if (!BaoCao || typeof BaoCao.thongKeDoanhThuCongNo !== 'function') {
    return res.status(501).json({ ok: false, data: null, error: 'Chua noi module BaoCao' });
  }
  const ketQua = await BaoCao.thongKeDoanhThuCongNo(req.query.kyBaoCao || '');
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

app.listen(PORT, function () {
  console.log('Server dang chay tai http://localhost:' + PORT);
});

module.exports = app;
