// Makes public/share.jpg, the picture shown when a page is shared: the logo and
// the business name on the paper colour. Run it again if either changes:
//   node scripts/share-image.ts
// The name comes from scripts/name.svg, where it is drawn as outlines in Young
// Serif: sharp cannot read the WOFF2 files the site's fonts come in, and would
// set the name in another font without saying so. If the name changes, that
// file has to be drawn again.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { business } from "../src/business.ts";
import { color, hex } from "./token-colors.ts";

const root = join(import.meta.dirname, "..");

const logo = await sharp(join(root, "src/assets/logo-hands.jpg"))
  .extract({ left: 90, top: 90, width: 595, height: 810 })
  .resize({ height: 530 })
  .toBuffer();

const outlines = readFileSync(join(root, "scripts/name.svg"), "utf8");
if (!outlines.includes(`<title>${business.name}</title>`)) {
  throw new Error(`scripts/name.svg does not draw "${business.name}"`);
}
const name = await sharp(Buffer.from(outlines.replaceAll("currentColor", hex("accent"))), { density: 144 })
  .resize({ width: 570 })
  .png()
  .toBuffer({ resolveWithObject: true });

const nameLeft = 540;
const nameTop = Math.round((630 - name.info.height) / 2) - 20;
const line = { create: { width: name.info.width, height: 2, channels: 3 as const, background: color("ornament") } };
const lineTop = nameTop + name.info.height + 36;

await sharp({ create: { width: 1200, height: 630, channels: 3, background: color("paper") } })
  .composite([
    { input: logo, left: 90, top: 50, blend: "multiply" }, // the logo file has a white background
    { input: name.data, left: nameLeft, top: nameTop },
    { input: line, left: nameLeft, top: lineTop },
    { input: line, left: nameLeft, top: lineTop + 6 },
  ])
  .jpeg({ quality: 88 })
  .toFile(join(root, "public/share.jpg"));
