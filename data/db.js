const { Pool } = require('pg');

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
