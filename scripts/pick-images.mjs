#!/usr/bin/env node
// Imports the chosen candidates into the site. Letters are the ones on the review page.
//   npm run images:pick -- door-bakery=B door-cafe=A
//   npm run images:pick                 # imports whatever is in art-direction/inbox/<id>.(png|jpg|webp)
// Writes public/images/generated/<id>.webp and its entry (size, blur placeholder) in manifest.json.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { grade } from './grade.mjs';
import { candidates, loadImages, root } from './lib-candidates.mjs';

const MAX_EDGE = 2048;
const outDir = path.join(root, 'public', 'images', 'generated');
const inbox = path.join(root, 'art-direction', 'inbox');
const manifestPath = path.join(outDir, 'manifest.json');
const images = await loadImages();

const jobs = [];
for (const arg of process.argv.slice(2)) {
  const [id, letter] = arg.split('=');
  const found = await candidates(id);
  const c = found.find((x) => x.letter === letter?.toUpperCase());
  if (!c) {
    console.error(`${arg}: no such candidate (${found.map((x) => x.letter).join(', ') || 'none generated'})`);
    process.exit(1);
  }
  jobs.push({ id, file: c.file });
}
if (!jobs.length) {
  for (const f of (await readdir(inbox)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
    jobs.push({ id: path.parse(f).name.toLowerCase(), file: path.join(inbox, f), fromInbox: true });
  }
}
if (!jobs.length) console.log('Nothing to import: pass id=letter, or put files in art-direction/inbox/.');

await mkdir(outDir, { recursive: true });
let manifest = {};
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}

for (const { id, file, fromInbox } of jobs) {
  const spec = images.find((i) => i.id === id);
  if (!spec) {
    console.warn(`skipped ${id}: not in prompts.json`);
    continue;
  }
  const [aw, ah] = spec.aspect.split(':').map(Number);
  const src = await sharp(file).metadata();
  // Largest crop of the right shape that fits the source; never enlarge.
  const fit = Math.min(src.width / aw, src.height / ah, MAX_EDGE / Math.max(aw, ah));
  const size = { width: Math.round(aw * fit), height: Math.round(ah * fit) };
  const out = path.join(outDir, `${id}.webp`);
  const info = await (await grade(file, spec.grade)).resize({ ...size, fit: 'cover' }).webp({ quality: 82 }).toFile(out);
  const blur = await sharp(out).resize(16).webp({ quality: 40 }).toBuffer();
  manifest[id] = { width: info.width, height: info.height, blurDataURL: `data:image/webp;base64,${blur.toString('base64')}` };
  if (fromInbox) await rm(file);
  console.log(`${id}  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(manifestPath, JSON.stringify(sorted, null, 2) + '\n');
