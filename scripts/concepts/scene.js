// Puts each finish in the real level 12, frozen at one instant, and takes its picture.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(__dirname, 'out');
const LOOKS = { hoje: null, a: { king: 'king_a', f: 1 }, b: { king: 'king_b', f: 1, hall: 'hall_b', flame: 'flame_b', ff: 1 }, c: { king: 'king4', f: 4, hall: 'hall2', flame: 'flame_c', ff: 4 } };
function picture(name, look, { width, height, ratio, query = '' }) {
  const art = pathToFileURL(OUT).href;
  const script = `<script>window.addEventListener('load',()=>{const look=${JSON.stringify(look)},pics={};const load=n=>new Promise(r=>{const i=new Image();i.onload=()=>{pics[n]=i;r()};i.src='${art}/'+n+'.png'});
  const wait=()=>state==='loading'?setTimeout(wait,30):go();async function go(){if(look)await Promise.all([look.king,look.hall,look.flame].filter(Boolean).map(load));
   Math.random=()=>.5;readCompleted&&0;score=2450;startLevel(11);cutscene=null;if(state!=='playing')setState('playing');
   const step=update;for(let i=0;i<200;i++){step(1/60);}
   bow.y=250;bow.empty=true;bow.animationTime=.05;arrowsLeft=24;remainingTime=97;
   arrows=[{x:392,y:kingPlace().y+24,w:50,h:5}];globs=[];throwGlob(kingPlace().x-120,kingPlace().y+190,300,2);
   for(const i of [1,5]){targets[i].hit=true;targets[i].popTime=9;}
   update=()=>{};updateHud();
   if(look){const old=drawSprite,smooth=on=>{ctx.imageSmoothingEnabled=on;ctx.imageSmoothingQuality='high'};
    drawSprite=(n,at,frame=0,alpha=1)=>{if(n==='king_skirt')return;if(n==='king'){smooth(look.f>1);ctx.drawImage(pics[look.king],Math.round(at.x),Math.round(at.y),150,566);smooth(false);return;}
     if(look.flame&&n==='crown_flame'){smooth(look.ff>1);ctx.drawImage(pics[look.flame],(frame%8)*22*look.ff,0,22*look.ff,30*look.ff,Math.round(at.x)-3,Math.round(at.y)-4,22,30);smooth(false);return;}
     old(n,at,frame,alpha)};
    if(look.hall){drawBackground=()=>{smooth(look.f>1);ctx.drawImage(pics[look.hall],0,0,800,600);smooth(false)};
     drawGlow=(x,y)=>{ctx.save();ctx.globalCompositeOperation='lighter';const n=look.f>1?0:6,g=ctx.createRadialGradient(x,y,2,x,y,62);
      if(n)for(let i=0;i<n;i++){const v=.20*(1-(i+.5)/n)**2;g.addColorStop(i/n,'rgba(255,140,50,'+v+')');g.addColorStop((i+.999)/n,'rgba(255,140,50,'+v+')');}else for(let i=0;i<=8;i++)g.addColorStop(i/8,'rgba(255,140,50,'+.24*(1-i/8)**2+')');
      ctx.fillStyle=g;ctx.fillRect(x-62,y-62,124,124);ctx.restore();};}}
   document.title='ok';}wait();});</script>`;
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('<head>', `<head><base href="${pathToFileURL(ROOT).href}/">`).replace('</body>', script + '</body>');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-'));
  try {
    fs.writeFileSync(path.join(folder, 'p.html'), html);
    execFileSync(process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--user-data-dir=' + path.join(folder, 'u'), '--force-device-scale-factor=' + ratio, `--window-size=${width},${height}`, '--virtual-time-budget=6000', '--screenshot=' + path.join(OUT, name + '.png'), pathToFileURL(path.join(folder, 'p.html')).href], { stdio: 'ignore', timeout: 60000 });
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); }
}
const [which, device = 'pc'] = process.argv.slice(2);
const sizes = { pc: { width: 1000, height: 860, ratio: 2 }, phone: { width: 844, height: 390, ratio: 2 } };
picture(`cena-${which}-${device}`, LOOKS[which], sizes[device]);
