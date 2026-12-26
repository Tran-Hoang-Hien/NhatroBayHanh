const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Doc file .env (neu co) de cau hinh ket noi DB ma khong can thu vien ngoai
(function napFileEnv() {
  try {
    const duongDan = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(duongDan)) return;
    const noiDung = fs.readFileSync(duongDan, 'utf8');
    noiDung.split(/\r?\n/).forEach(function (dong) {
      const dongGon = dong.trim();
      if (!dongGon || dongGon.startsWith('#')) return;
      const viTri = dongGon.indexOf('=');
      if (viTri === -1) return;
      const khoa = dongGon.slice(0, viTri).trim();
      const giaTri = dongGon.slice(viTri + 1).trim().replace(/^["']|["']$/g, '');
      if (khoa && process.env[khoa] === undefined) {
        process.env[khoa] = giaTri;
      }
    });
  } catch (err) {
    // Bo qua neu khong doc duoc .env
  }
})();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'nhatro_bayhanh',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres'
});

async function chaySQL(sql, params = []) {
  const result = await pool.query(sql, params);
  return result.rows;
}

module.exports = {
  pool,
  chaySQL
};
