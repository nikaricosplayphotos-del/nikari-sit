import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const input = path.join(__dirname, "../public/collaborator/spirit-blossom-orb-source.png");
const output = path.join(__dirname, "../public/collaborator/spirit-blossom-orb.png");

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);

  if (luminance < 20 && r < 28 && g < 28 && b < 32) {
    data[i + 3] = 0;
    continue;
  }

  if (luminance < 48 && chroma < 24) {
    const fade = Math.max(0, (luminance - 10) / 38);
    data[i + 3] = Math.round(data[i + 3] * fade);
  }
}

await sharp(data, {
  raw: {
    width: info.width,
    height: info.height,
    channels: 4
  }
})
  .trim({ threshold: 12 })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(output);

const meta = await sharp(output).metadata();
console.log(`Saved ${output} — format=${meta.format}, hasAlpha=${meta.hasAlpha}, size=${meta.width}x${meta.height}`);
