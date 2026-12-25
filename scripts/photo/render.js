// Renders GLSL scenes in headless Chrome: one compilation, any number of frames laid out in a strip.
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { pathToFileURL } = require('url');
const BROWSERS = [process.env.BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

// Runs in the page. Draws each frame larger than needed, in tiles so that no draw call takes too long, and shrinks it.
function paint({ source, width, height, scale, over, frames, strips, sharpen = 0 }) {
  const errors = [];
  const [W, H] = [width * scale * over, height * scale * over];
  const view = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const gl = view.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
  const program = gl.createProgram();
  const add = (type, text) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) errors.push(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  };
  add(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}');
  add(gl.FRAGMENT_SHADER, source);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) errors.push('link: ' + gl.getProgramInfoLog(program));
  if (errors.length) return { errors };
  gl.useProgram(program);
  gl.viewport(0, 0, W, H);
  gl.enable(gl.SCISSOR_TEST);
  const set = (name, value) => { const at = gl.getUniformLocation(program, name); if (at) gl['uniform' + (Array.isArray(value) ? value.length + 'fv' : '1f')](at, value); };
  set('uScale', scale * over); set('uHeight', height);
  const outputs = strips.map(({ at = scale }) => Object.assign(document.createElement('canvas'), { width: width * at * frames.length, height: height * at }));
  const pixel = new Uint8Array(4);
  frames.forEach((values, i) => {
    set('uPower', 1);
    for (const [name, value] of Object.entries(values)) set(name, value);
    for (let y = 0; y < H; y += 128) for (let x = 0; x < W; x += 256) { gl.scissor(x, y, 256, 128); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); }
    outputs.forEach((output, k) => {
      const context = output.getContext('2d'), at = strips[k].at ?? scale;
      context.imageSmoothingQuality = 'high';
      context.drawImage(view, i * width * at, 0, width * at, height * at);
    });
  });
  // Small features, such as a face, lose their edges when shrunk. Colors are weighed by alpha, so the outline gets no halo.
  if (sharpen) for (const output of outputs) {
    const context = output.getContext('2d'), { width: w, height: h } = output;
    const picture = context.getImageData(0, 0, w, h), from = picture.data.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const at = (y * w + x) * 4;
      if (!from[at + 3]) continue;
      for (let c = 0; c < 3; c++) {
        let sum = 0, weight = 0;
        for (const near of [at - 4, at + 4, at - w * 4, at + w * 4]) { sum += from[near + c] * from[near + 3]; weight += from[near + 3]; }
        if (weight) picture.data[at + c] = from[at + c] + sharpen * (from[at + c] - sum / weight);
      }
    }
    context.putImageData(picture, 0, 0);
  }
  return { images: outputs.map((output, k) => output.toDataURL(strips[k].type ?? 'image/png', strips[k].quality)) };
}
// strips: the files wanted, each with its scale, type and quality. Resolves to one buffer for each.
function renderStrips({ parts, defines = {}, ...options }) {
  const browser = BROWSERS.find(file => file && fs.existsSync(file));
  if (!browser) throw new Error('Chrome or Edge not found. Set BROWSER to its path.');
  const source = '#version 300 es\nprecision highp float;precision highp int;uniform float uScale,uHeight,uPower,uTime;out vec4 outColor;\n' + Object.entries(defines).map(([name, value]) => '#define ' + name + ' ' + value + '\n').join('') + parts.map(read).join('\n');
  const html = `<body><script>${paint}\ndocument.body.innerHTML='<pre>'+btoa(JSON.stringify(paint(${JSON.stringify({ over: 2, scale: 2, ...options, source })})))+'</pre>';</script>`;
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'photo-'));
  try {
    const page = path.join(folder, 'page.html');
    fs.writeFileSync(page, html);
    const dom = execFileSync(browser, ['--headless=new', '--dump-dom', '--ignore-gpu-blocklist', '--use-angle=gl', '--user-data-dir=' + path.join(folder, 'profile'), pathToFileURL(page).href], { maxBuffer: 1 << 29, timeout: 110000, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const found = dom.match(/<pre>([^<]*)<\/pre>/);
    if (!found) throw new Error('The browser returned no picture.');
    const { errors, images } = JSON.parse(Buffer.from(found[1], 'base64').toString());
    if (errors) throw new Error(errors.join('\n'));
    return images.map(url => Buffer.from(url.split(',')[1], 'base64'));
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); }
}
module.exports = { renderStrips };
