const path = require('path');
const express = require('express');
const PhongTro = require('./business/PhongTro');
const KhachThue = require('./business/KhachThue');
const HopDongThue = require('./business/HopDongThue');
const HoaDon = require('./business/HoaDon');
const BaoCao = require('./business/BaoCao');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use('/ui', express.static(path.join(__dirname, 'ui')));

// Truy cap goc http://localhost:3000/ -> chuyen sang man hinh dang nhap
app.get('/', function (req, res) {
  res.redirect('/ui/MHDangNhap.html');
});

// Neu nguoi dung go truc tiep /MHDangNhap.html (khong co /ui) -> chuyen ve /ui
app.get('/MHDangNhap.html', function (req, res) {
  res.redirect('/ui/MHDangNhap.html');
});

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

// 6. Danh sach khach thue (do combo lap hop dong)
app.get('/api/khach-thue', async function (req, res) {
  const ketQua = await KhachThue.layDanhSach();
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 6b. Danh sach hop dong (Nguoi B)
app.get('/api/hop-dong', async function (req, res) {
  const ketQua = await HopDongThue.layDanhSach(req.query || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 7. Lap hop dong (Nguoi B)
app.post('/api/hop-dong', async function (req, res) {
  const ketQua = await HopDongThue.lapHopDong(req.body || {});
  res.status(ketQua.ok ? 201 : 400).json(ketQua);
});

// 8. Cap nhat hop dong (Nguoi B)
app.put('/api/hop-dong/:maHD', async function (req, res) {
  const ketQua = await HopDongThue.capNhatHopDong(req.params.maHD, req.body || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 9. Thanh ly hop dong (Nguoi B / C)
app.patch('/api/hop-dong/:maHD/thanh-ly', async function (req, res) {
  const ketQua = await HopDongThue.thanhLyHopDong(req.params.maHD);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 9b. Khach thue gui yeu cau tra phong (Nguoi C)
app.patch('/api/hop-dong/:maHD/tra-phong', async function (req, res) {
  const ketQua = await HopDongThue.yeuCauTraPhong(req.params.maHD);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 9c. Xoa hop dong (Nguoi B)
app.delete('/api/hop-dong/:maHD', async function (req, res) {
  const ketQua = await HopDongThue.xoaHopDong(req.params.maHD);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 10. Danh sach hoa don (Nguoi D)
app.get('/api/hoa-don', async function (req, res) {
  const ketQua = await HoaDon.layDanhSach(req.query || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 11. Them hoa don (Nguoi D)
app.post('/api/hoa-don', async function (req, res) {
  const ketQua = await HoaDon.themHoaDon(req.body || {});
  res.status(ketQua.ok ? 201 : 400).json(ketQua);
});

// 12. Thanh toan hoa don (Nguoi D)
app.patch('/api/hoa-don/:maHoaDon/thanh-toan', async function (req, res) {
  const hinhThucTT = (req.body && req.body.hinhThucTT) || 'Tiền mặt';
  const ketQua = await HoaDon.thanhToan(req.params.maHoaDon, hinhThucTT);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 12b. Cap nhat hoa don (Nguoi D)
app.put('/api/hoa-don/:maHoaDon', async function (req, res) {
  const ketQua = await HoaDon.capNhatHoaDon(req.params.maHoaDon, req.body || {});
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 12c. Xoa hoa don (Nguoi D)
app.delete('/api/hoa-don/:maHoaDon', async function (req, res) {
  const ketQua = await HoaDon.xoaHoaDon(req.params.maHoaDon);
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// 13. Bao cao doanh thu & cong no (Nguoi D)
app.get('/api/bao-cao', async function (req, res) {
  const ketQua = await BaoCao.thongKeDoanhThuCongNo(req.query.kyBaoCao || '');
  res.status(ketQua.ok ? 200 : 400).json(ketQua);
});

// API khong ton tai -> tra JSON (UI luon goi response.json())
app.use('/api', function (req, res) {
  res.status(404).json({
    ok: false,
    data: null,
    error: 'Khong tim thay API: ' + req.method + ' ' + req.originalUrl
  });
});

// Xu ly loi tap trung
app.use(function (err, req, res, next) {
  if (res.headersSent) return next(err);
  res.status(500).json({ ok: false, data: null, error: err.message || 'Loi may chu' });
});

app.listen(PORT, function () {
  console.log('Server dang chay tai http://localhost:' + PORT);
  console.log('Man hinh dang nhap: http://localhost:' + PORT + '/ui/MHDangNhap.html');
});

module.exports = app;
