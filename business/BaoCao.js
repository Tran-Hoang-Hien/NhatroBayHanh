const BaoCaoDB = require('../data/BaoCaoDB');

class BaoCao {
  static async thongKeDoanhThuCongNo(kyBaoCao) {
    try {
      const ky = kyBaoCao ? String(kyBaoCao).trim() : '';
      const tongHop = await BaoCaoDB.tinhTongHopTheoKy(ky);

      return {
        ok: true,
        data: {
          kyBaoCao: tongHop.kyBaoCao,
          doanhThuThang: Number(tongHop.doanhThuThang || 0),
          daThuThangNay: Number(tongHop.daThuThangNay || 0),
          tongTienNo: Number(tongHop.tongTienNo || 0),
          chiPhiSuaSuCo: Number(tongHop.chiPhiSuaSuCo || 0),
          dsHoaDon: Array.isArray(tongHop.dsHoaDon) ? tongHop.dsHoaDon : []
        },
        error: null
      };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: err.message || 'Không thể thống kê doanh thu và công nợ.'
      };
    }
  }
}

module.exports = BaoCao;
