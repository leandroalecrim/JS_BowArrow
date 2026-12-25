// Concept art: renders a GLSL scene in headless Chrome and returns its pixels.
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { pathToFileURL } = require('url');
const CHROME = process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
function browse(html, extra = []) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'king-'));
  try {
    const page = path.join(folder, 'p.html');
    fs.writeFileSync(page, html);
    return execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--user-data-dir=' + path.join(folder, 'u'), ...extra, pathToFileURL(page).href], { maxBuffer: 1 << 29, timeout: 70000, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); }
}
function shader({ parts, defines = '', width, height, scale, mode = 0, power = 2.2 }) {
  const src = `#version 300 es\nprecision highp float;precision highp int;uniform float uScale,uHeight,uOffset,uPower,uTime;uniform int uMode;out vec4 outColor;\n${defines}\n${parts.map(read).join('\n')}`;
  const W = width * scale, H = height * scale;
  const html = `<body><script>
const c=document.createElement('canvas');c.width=${W};c.height=${H};const g=c.getContext('webgl2',{preserveDrawingBuffer:true,premultipliedAlpha:false,antialias:false});
let out='';const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))out+='ERR '+g.getShaderInfoLog(x);return x};
const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'#version 300 es\\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}'));
g.attachShader(P,sh(g.FRAGMENT_SHADER,${JSON.stringify(src)}));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))out+='LINK '+g.getProgramInfoLog(P);
g.useProgram(P);const u=(n,v)=>g.uniform1f(g.getUniformLocation(P,n),v);u('uScale',${scale});u('uHeight',${height});u('uPower',${power});u('uOffset',0);g.uniform1i(g.getUniformLocation(P,'uMode'),${mode});
g.enable(g.SCISSOR_TEST);const px=new Uint8Array(4);for(let y=0;y<${H};y+=48)for(let x=0;x<${W};x+=200){g.scissor(x,y,200,48);g.drawArrays(g.TRIANGLES,0,3);g.readPixels(x,y,1,1,g.RGBA,g.UNSIGNED_BYTE,px);}
document.body.innerHTML='<pre>'+(out||c.toDataURL())+'</pre>';</script>`;
  const dom = browse(html, ['--dump-dom', '--ignore-gpu-blocklist', '--use-angle=' + (process.env.ANGLE || 'gl')]);
  const got = dom.match(/<pre>([\s\S]*?)<\/pre>/)?.[1] ?? 'nothing: ' + dom.slice(0, 300);
  if (!got.startsWith('data:')) throw new Error(got.slice(0, 3000));
  return Buffer.from(got.split(',')[1], 'base64');
}
module.exports = { shader, browse };
