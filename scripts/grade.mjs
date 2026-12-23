// Colour correction for approved images: nudges one range of hues so a photo matches the palette.
// A rule in prompts.json looks like { "hue": 332, "width": 24, "shift": -6, "sat": 1.45, "val": 1.03, "minSat": 0.06 }.
// Dark pixels (the plum walls) are left alone.
import sharp from 'sharp';

const smooth = (x, a, b) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function toHsv(r, g, b) {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max ? d / max : 0, max];
}

function toRgb(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)];
}

/** Returns a sharp instance with the rules applied. */
export async function grade(file, rules = []) {
  if (!rules.length) return sharp(file);
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < data.length; p += 3) {
    const [h, s, v] = toHsv(data[p], data[p + 1], data[p + 2]);
    for (const r of rules) {
      const distance = Math.abs(((h - r.hue + 540) % 360) - 180);
      const amount = (1 - smooth(distance, r.width * 0.6, r.width)) * smooth(s, r.minSat * 0.6, r.minSat) * smooth(v, 75, 130);
      if (amount <= 0) continue;
      const rgb = toRgb(
        (h + r.shift * amount + 360) % 360,
        Math.min(1, s * (1 + (r.sat - 1) * amount)),
        Math.min(255, v * (1 + (r.val - 1) * amount)),
      );
      data.set(rgb.map(Math.round), p);
      break;
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } });
}
