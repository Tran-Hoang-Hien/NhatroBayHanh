const express = require('express');
const path = require('path');

const PhongTro = require('./business/PhongTro');
const KhachThue = require('./business/KhachThue');
const ChuTro = require('./business/ChuTro');
const HopDongThue = require('./business/HopDongThue');
const HoaDon = require('./business/HoaDon');
const BaoCao = require('./business/BaoCao');
const SuCo = require('./business/SuCo');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'ui')));

app.get('/', (req, res) => {
  res.redirect('/MHDangNhap.html');
});

// 1. Đăng nhập & Đăng ký
app.post('/api/dang-nhap', async (req, res) => {
  const { maND, matKhau, vaiTro } = req.body || {};
  const kq = await KhachThue.dangNhap(maND, matKhau, vaiTro);
  res.status(kq.ok ? 200 : 401).json(kq);
});

app.post('/api/dang-ky', async (req, res) => {
  const kq = await KhachThue.dangKy(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

// Hỗ trợ danh sách khách thuê cho màn hình Hợp đồng
app.get('/api/khach-thue', async (req, res) => {
  const kq = await KhachThue.layDanhSachKhach();
  res.status(kq.ok ? 200 : 500).json(kq);
});

app.get('/api/khach-thue/:maND', async (req, res) => {
  const kq = await KhachThue.layThongTinKhach(req.params.maND);
  res.status(kq.ok ? 200 : 404).json(kq);
});

app.post('/api/khach-thue', async (req, res) => {
  const kq = await KhachThue.themKhachThue(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

app.put('/api/khach-thue/:maND', async (req, res) => {
  const kq = await KhachThue.capNhatThongTin(req.params.maND, req.body);
  res.status(kq.ok ? 200 : 400).json(kq);
});

// 2-5. Phòng trọ
app.get('/api/phong', async (req, res) => {
  const { tenPhong, trangThai } = req.query;
  const kq = await PhongTro.layDanhSach({ tenPhong, trangThai });
  res.status(kq.ok ? 200 : 500).json(kq);
});

app.post('/api/phong', async (req, res) => {
  const kq = await PhongTro.themPhong(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

app.put('/api/phong/:maPhong', async (req, res) => {
  const kq = await PhongTro.capNhatPhong(req.params.maPhong, req.body);
  res.status(kq.ok ? 200 : 400).json(kq);
});

app.delete('/api/phong/:maPhong', async (req, res) => {
  const kq = await PhongTro.xoaPhong(req.params.maPhong);
  res.status(kq.ok ? 200 : 400).json(kq);
});

// 6-9. Hợp đồng thuê
app.get('/api/hop-dong', async (req, res) => {
  const { tuKhoa, trangThai, maND } = req.query;
  const kq = await HopDongThue.layDanhSach({ tuKhoa, trangThai, maND });
  res.status(kq.ok ? 200 : 500).json(kq);
});

app.post('/api/hop-dong', async (req, res) => {
  const kq = await HopDongThue.lapHopDong(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

app.put('/api/hop-dong/:maHD', async (req, res) => {
  const kq = await HopDongThue.capNhatHopDong(req.params.maHD, req.body);
  res.status(kq.ok ? 200 : 400).json(kq);
});

app.patch('/api/hop-dong/:maHD/thanh-ly', async (req, res) => {
  const kq = await ChuTro.duyetThanhLyHopDong(req.params.maHD);
  res.status(kq.ok ? 200 : 400).json(kq);
});

app.delete('/api/hop-dong/:maHD', async (req, res) => {
  const kq = await HopDongThue.xoaHopDong(req.params.maHD);
  res.status(kq.ok ? 200 : 400).json(kq);
});

// 10-12. Hóa đơn & Thanh toán
app.get('/api/hoa-don', async (req, res) => {
  const { kyHoaDon, maND, trangThai } = req.query;
  const kq = await HoaDon.layDanhSach({ kyHoaDon, maND, trangThai });
  res.status(kq.ok ? 200 : 500).json(kq);
});

app.post('/api/hoa-don', async (req, res) => {
  const kq = await HoaDon.themHoaDon(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

app.patch('/api/hoa-don/:maHoaDon/thanh-toan', async (req, res) => {
  const { hinhThucTT } = req.body || {};
  const kq = await HoaDon.thanhToan(req.params.maHoaDon, hinhThucTT);
  res.status(kq.ok ? 200 : 400).json(kq);
});

app.put('/api/hoa-don/:maHoaDon', async (req, res) => {
  const kq = await HoaDon.capNhatHoaDon(req.params.maHoaDon, req.body);
  res.status(kq.ok ? 200 : 400).json(kq);
});

app.delete('/api/hoa-don/:maHoaDon', async (req, res) => {
  const kq = await HoaDon.xoaHoaDon(req.params.maHoaDon);
  res.status(kq.ok ? 200 : 400).json(kq);
});

// Sự cố (Khách thuê báo hỏng & Chủ trọ tiếp nhận xử lý)
app.get('/api/su-co', async (req, res) => {
  const { trangThai, maND, maPhong } = req.query;
  const kq = await SuCo.layDanhSach({ trangThai, maND, maPhong });
  res.status(kq.ok ? 200 : 500).json(kq);
});

app.post('/api/su-co', async (req, res) => {
  const kq = await SuCo.baoCaoSuCo(req.body);
  res.status(kq.ok ? 201 : 400).json(kq);
});

app.patch('/api/su-co/:maSuCo', async (req, res) => {
  const kq = await SuCo.capNhatXuLy(req.params.maSuCo, req.body);
  res.status(kq.ok ? 200 : 400).json(kq);
});

// 13. Báo cáo doanh thu & công nợ
app.get('/api/bao-cao', async (req, res) => {
  const { kyBaoCao } = req.query;
  const kq = await BaoCao.thongKeDoanhThuCongNo(kyBaoCao);
  res.status(kq.ok ? 200 : 500).json(kq);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server Nhà trọ Bảy Hạnh đang chạy tại http://localhost:${PORT}`);
  });
}

module.exports = app;
