// Shared by build-review and pick-images: candidates per image id, oldest first, lettered A, B, C…
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const rawDir = path.join(root, 'art-direction', '.raw', 'local');

export async function loadImages() {
  return JSON.parse(await readFile(path.join(root, 'art-direction', 'prompts.json'), 'utf8')).images;
}

export async function candidates(id) {
  let files = [];
  try {
    files = (await readdir(path.join(rawDir, id))).filter((f) => f.endsWith('.png'));
  } catch {}
  const timed = await Promise.all(files.map(async (f) => ({ f, t: (await stat(path.join(rawDir, id, f))).mtimeMs })));
  timed.sort((a, b) => a.t - b.t || a.f.localeCompare(b.f));
  return timed.map(({ f }, i) => ({ letter: String.fromCharCode(65 + i), file: path.join(rawDir, id, f), seed: f.replace('.png', '') }));
}
