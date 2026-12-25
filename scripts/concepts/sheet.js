// The four kings side by side, cut from the pictures of the level.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const OUT = path.join(__dirname, 'out');
const cells = [['hoje', 'Hoje'], ['a', '1. Pixel art atual'], ['b', '2. Meio-termo'], ['c', '3. Quase foto']];
const html = `<meta charset=utf8><style>*{margin:0;box-sizing:border-box}body{background:#0d0d14;color:#f0e4c4;font:600 25px Georgia;display:flex;gap:16px;padding:16px;width:1600px}div{flex:1;text-align:center}i{display:block;height:640px;margin-top:12px;background-size:1270px;background-position:-885px -408px}</style>` +
  cells.map(([id, label]) => `<div>${label}<i style="background-image:url('${pathToFileURL(path.join(OUT, 'cena-' + id + '-pc.png')).href}')"></i></div>`).join('');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
fs.writeFileSync(path.join(folder, 'p.html'), html);
execFileSync(process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--user-data-dir=' + path.join(folder, 'u'), '--force-device-scale-factor=1.5', '--window-size=1600,715', '--screenshot=' + path.join(OUT, 'comparacao.png'), pathToFileURL(path.join(folder, 'p.html')).href], { stdio: 'ignore', timeout: 60000 });
fs.rmSync(folder, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 });
