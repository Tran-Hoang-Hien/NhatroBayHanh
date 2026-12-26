const fs = require('fs');
const path = require('path');
const thuMucUi = path.join(__dirname, 'ui');
let coLoi = false;
fs.readdirSync(thuMucUi)
  .filter(function (f) { return f.toLowerCase().endsWith('.html'); })
  .forEach(function (f) {
    const noiDung = fs.readFileSync(path.join(thuMucUi, f), 'utf8');
    const mang = noiDung.match(/<script>([\s\S]*?)<\/script>/g) || [];
    mang.forEach(function (khoi) {
      const code = khoi.replace(/^<script>/, '').replace(/<\/script>$/, '');
      try {
        new Function(code);
        console.log('OK  ' + f);
      } catch (err) {
        coLoi = true;
        console.log('LOI ' + f + ': ' + err.message);
      }
    });
    const links = noiDung.match(/href="([^"]+)"/g) || [];
    links.forEach(function (l) {
      const m = l.match(/href="([^"]+)"/);
      if (!m) return;
      const href = m[1];
      if (href.startsWith('http') || href.startsWith('#') || href.startsWith('/api')) return;
      const ten = href.replace(/^\.\//, '').replace(/^\/ui\//, '').split('?')[0];
      if (ten && !fs.existsSync(path.join(thuMucUi, ten))) {
        coLoi = true;
        console.log('LINK CHET trong ' + f + ': ' + href);
      }
    });
  });
console.log(coLoi ? 'CO LOI' : 'TAT CA UI HOP LE');
