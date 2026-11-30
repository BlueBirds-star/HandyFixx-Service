import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const sourceDir = path.join(root, "assets", "originals");
const publicDir = path.join(root, "public", "images");
const appDir = path.join(root, "app");
const imageNames = (await fs.readdir(sourceDir))
  .filter((name) => /^HandyFix_Service_(0[1-9]|10)\.jpg$/.test(name))
  .sort();

if (imageNames.length !== 10) {
  throw new Error(`Expected 10 HandyFix service photos; found ${imageNames.length}.`);
}

for (const sizeName of ["tile", "large"]) {
  await fs.mkdir(path.join(publicDir, sizeName), { recursive: true });
}
await fs.mkdir(path.join(publicDir, "brand"), { recursive: true });

for (const name of imageNames) {
  const source = path.join(sourceDir, name);
  const stem = path.parse(name).name;

  await sharp(source)
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(publicDir, "tile", `${stem}.webp`));

  await sharp(source)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 86, effort: 5 })
    .toFile(path.join(publicDir, "large", `${stem}.webp`));
}

const logoPath = path.join(sourceDir, "logo.jpg");
const logo = sharp(logoPath).rotate();
const logoMeta = await logo.metadata();
if (logoMeta.width !== 600 || logoMeta.height !== 400) {
  throw new Error(`Expected a 600x400 logo; found ${logoMeta.width}x${logoMeta.height}.`);
}

await logo
  .clone()
  .extract({ left: 45, top: 8, width: 510, height: 245 })
  .webp({ quality: 90 })
  .toFile(path.join(publicDir, "brand", "handyfix-logo-header.webp"));

await logo
  .clone()
  .webp({ quality: 90 })
  .toFile(path.join(publicDir, "brand", "handyfix-logo-full.webp"));

const mark = await logo
  .clone()
  .extract({ left: 140, top: 4, width: 316, height: 170 })
  .resize({ width: 440, height: 245, fit: "contain", background: "#ffffff" })
  .png()
  .toBuffer();

const squareMark = await sharp({
  create: { width: 512, height: 512, channels: 3, background: "#ffffff" },
})
  .composite([{ input: mark, left: 36, top: 133 }])
  .png()
  .toBuffer();

await fs.writeFile(path.join(publicDir, "brand", "handyfix-house-mark.png"), squareMark);
await fs.writeFile(path.join(appDir, "icon.png"), squareMark);

const faviconPng = await sharp(squareMark).resize(256, 256).png().toBuffer();
const ico = Buffer.alloc(22 + faviconPng.length);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 0;
ico[7] = 0;
ico[8] = 0;
ico[9] = 0;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(faviconPng.length, 14);
ico.writeUInt32LE(22, 18);
faviconPng.copy(ico, 22);
await fs.writeFile(path.join(appDir, "favicon.ico"), ico);

console.log(`Prepared ${imageNames.length} photos in tile and large WebP sizes, plus three logo assets and branded app icons.`);
