// Generates the PNG app icons (no image tools needed): a charcoal square with
// the 1·3·3 dot pattern — one large dot (Deep Work) over two rows of three.
// Run: npm run icons
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const INK = [0x1c, 0x1c, 0x1e];
const PAPER = [0xfa, 0xfa, 0xf8];
const GAP = 0.15;
const DOTS = [
  [0.5, 0.5 - GAP, 0.062],
  ...[-1, 0, 1].flatMap((c) => [
    [0.5 + c * GAP, 0.5, 0.042],
    [0.5 + c * GAP, 0.5 + GAP, 0.042],
  ]),
];

function render(size) {
  const SS = 4; // supersampling for smooth edges
  const rgb = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let hits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const u = (x + (sx + 0.5) / SS) / size;
          const v = (y + (sy + 0.5) / SS) / size;
          if (DOTS.some(([cx, cy, r]) => (u - cx) ** 2 + (v - cy) ** 2 <= r * r)) hits++;
        }
      }
      const t = hits / (SS * SS);
      for (let i = 0; i < 3; i++) rgb[(y * size + x) * 3 + i] = Math.round(INK[i] + (PAPER[i] - INK[i]) * t);
    }
  }
  return rgb;
}

function png(size, rgb) {
  const stride = size * 3;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public/icons', { recursive: true });
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['maskable-512.png', 512], // dots sit inside the maskable safe zone
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(`public/icons/${name}`, png(size, render(size)));
  console.log('wrote', name);
}
