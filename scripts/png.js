// Minimal PNG reader and writer (8-bit RGBA, not interlaced), so sprites need no dependencies.
// Backgrounds are written with a color table instead, which makes them much smaller.
const fs = require('fs');
const zlib = require('zlib');

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CHANNELS = 4;

function readPng(filename) {
  const file = fs.readFileSync(filename);
  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);
  if (file[24] !== 8 || file[25] !== 6 || file[28] !== 0) throw new Error('Unsupported PNG format: ' + filename);
  const chunks = [];
  for (let at = 8; at < file.length;) {
    const length = file.readUInt32BE(at);
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT') chunks.push(file.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const stride = width * CHANNELS;
  const data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const at = y * stride + i;
      const left = i >= CHANNELS ? data[at - CHANNELS] : 0;
      const up = y > 0 ? data[at - stride] : 0;
      const corner = y > 0 && i >= CHANNELS ? data[at - stride - CHANNELS] : 0;
      data[at] = raw[y * (stride + 1) + 1 + i] + predict(filter, left, up, corner);
    }
  }
  return { width, height, data };
}
function predict(filter, left, up, corner) {
  if (filter === 0) return 0;
  if (filter === 1) return left;
  if (filter === 2) return up;
  if (filter === 3) return (left + up) >> 1;
  const estimate = left + up - corner;
  const [a, b, c] = [Math.abs(estimate - left), Math.abs(estimate - up), Math.abs(estimate - corner)];
  if (a <= b && a <= c) return left;
  return b <= c ? up : corner;
}
function chunk(type, body) {
  const result = Buffer.alloc(body.length + 12);
  result.writeUInt32BE(body.length, 0);
  result.write(type, 4, 'latin1');
  body.copy(result, 8);
  result.writeUInt32BE(crc32(result.subarray(4, body.length + 8)), body.length + 8);
  return result;
}
function crc32(bytes) {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
  }
  return ~crc >>> 0;
}
function writePng(filename, { width, height, data }) {
  const stride = width * CHANNELS;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  fs.writeFileSync(filename, encode(width, height, 6, raw));
}
// pixels holds one '#rrggbb' per pixel, up to 256 different ones.
function encodeIndexedPng({ width, height, pixels }) {
  const colors = [...new Set(pixels)].sort();
  if (colors.length > 256) throw new Error('Too many colors: ' + colors.length);
  const index = new Map(colors.map((color, i) => [color, i]));
  const raw = Buffer.alloc((width + 1) * height);
  pixels.forEach((color, i) => { raw[i + Math.floor(i / width) + 1] = index.get(color); });
  return encode(width, height, 3, raw, [chunk('PLTE', Buffer.from(colors.map(color => color.slice(1)).join(''), 'hex'))]);
}
function encode(width, height, colorType, raw, extra = []) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, colorType], 8);
  return Buffer.concat([
    SIGNATURE, chunk('IHDR', header), ...extra, chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
module.exports = { readPng, writePng, encodeIndexedPng };
