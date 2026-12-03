import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve('reports');
const { figures } = JSON.parse(readFileSync(path.join(root, 'screenshot-manifest.json'), 'utf8'));
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const width = 480, height = 310, columns = 4;
const layers = [];
for (const [i, figure] of figures.entries()) {
  const left = i % columns * width, top = Math.floor(i / columns) * height;
  layers.push({ input: await sharp(path.join(root, 'screenshots', figure.filename)).resize(width - 16, 264, { fit: 'contain', background: '#edf1f6' }).png().toBuffer(), left: left + 8, top });
  const label = `<svg width="480" height="46"><rect width="480" height="46" fill="white"/><text x="10" y="18" font-size="14" font-family="sans-serif" fill="#172438">${i+1}. ${escape(figure.title)}</text><text x="10" y="36" font-size="11" font-family="sans-serif" fill="#5e6c80">${escape(figure.filename)}</text></svg>`;
  layers.push({ input: Buffer.from(label), left, top: top + 264 });
}
await sharp({ create: { width: width * columns, height: height * Math.ceil(figures.length / columns), channels: 3, background: '#ffffff' } }).composite(layers).png().toFile(path.join(root, 'contact-sheet.png'));
const csv = value => `"${String(value).replaceAll('"', '""')}"`;
writeFileSync(path.join(root, 'figure-captions.csv'), ['Figure,File,Title,Caption', ...figures.map((f,i) => [i+1,f.filename,f.title,f.caption].map(csv).join(','))].join('\r\n'));
console.log(`Validated ${figures.length} readable PNGs; created contact sheet and caption CSV.`);
