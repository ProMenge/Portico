#!/usr/bin/env node
// Contact sheets of the local candidates, for choosing:
//   art-direction/.raw/local/review.html      every candidate, full size on click
//   art-direction/.raw/local/sheets/<n>.jpg   small sheets, easy to send in a chat
// Arched slots are previewed inside the arch, because it crops the top corners.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { candidates, loadImages, rawDir } from './lib-candidates.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const arched = (img) => img.aspect === '3:4';
const rows = [];
for (const img of await loadImages()) rows.push({ img, found: await candidates(img.id) });

const sections = rows
  .map(({ img, found }) => {
    const cards = found
      .map((c) => {
        const src = `${img.id}/${c.seed}.png`;
        return `<figure><a href="${src}" target="_blank"><img class="${arched(img) ? 'arch' : ''}" style="aspect-ratio:${img.aspect.replace(':', '/')}" src="${src}" alt="${img.id} option ${c.letter}" loading="lazy"></a><figcaption><b>${c.letter}</b> · seed ${c.seed}</figcaption></figure>`;
      })
      .join('');
    return `<section><h2>${img.id} <small>${img.aspect} · ${esc(img.use)}</small></h2><p>${esc(img.prompt)}</p><div class="row">${cards || '<em>No candidates yet.</em>'}</div></section>`;
  })
  .join('');

await mkdir(rawDir, { recursive: true });
await writeFile(
  path.join(rawDir, 'review.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Portico image review</title>
<style>body{margin:0;padding:32px;font:16px/1.5 system-ui,sans-serif;background:#f3efe6;color:#1b1a17}h1{font:400 40px Georgia,serif;margin:0 0 8px}
section{border-top:1px solid #1b1a17;padding:24px 0 40px}h2{font-size:20px;margin:0}small,p{font-weight:400;color:#5c574d;font-size:14px}p{max-width:90ch}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}img{width:100%;display:block;object-fit:cover}.arch{border-radius:999px 999px 0 0}figure{margin:0}figcaption{font-size:14px;padding-top:6px}</style></head>
<body><h1>Portico image review</h1><p>Choose one per image, for example: door-bakery=B door-cafe=A. Or say “redo” and what to change.</p>${sections}</body></html>`,
);

// JPEG sheets: one row per image, five images per sheet.
const H = 420, GAP = 16, LABEL = 44, WIDTH = 1800;
const sheets = path.join(rawDir, 'sheets');
await rm(sheets, { recursive: true, force: true });
await mkdir(sheets, { recursive: true });
const filled = rows.filter((r) => r.found.length);
for (let s = 0; s * 5 < filled.length; s++) {
  const part = filled.slice(s * 5, s * 5 + 5);
  const layers = [];
  for (const [r, { img, found }] of part.entries()) {
    const top = r * (H + LABEL + GAP);
    const [aw, ah] = img.aspect.split(':').map(Number);
    const shown = found.slice(0, 5);
    const w = Math.min(Math.round((H * aw) / ah), Math.floor((WIDTH - GAP) / shown.length) - GAP);
    let labels = '';
    for (const [i, c] of shown.entries()) {
      const left = GAP + i * (w + GAP);
      layers.push({ input: await sharp(c.file).resize(w, H, { fit: 'inside' }).toBuffer(), top: top + LABEL, left });
      labels += `<text x="${left}" y="32" font-family="sans-serif" font-size="24" fill="#1b1a17">${img.id} ${c.letter}</text>`;
    }
    layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${LABEL}">${labels}</svg>`), top, left: 0 });
  }
  const file = path.join(sheets, `${s + 1}.jpg`);
  await sharp({ create: { width: WIDTH, height: part.length * (H + LABEL + GAP), channels: 3, background: '#f3efe6' } })
    .composite(layers)
    .jpeg({ quality: 82 })
    .toFile(file);
  console.log(file);
}
console.log(path.join(rawDir, 'review.html'));
