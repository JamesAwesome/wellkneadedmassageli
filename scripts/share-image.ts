// Makes public/share.jpg, the picture shown when a page is shared: the logo and
// the business name on the paper colour. Run it again if either changes:
//   node scripts/share-image.ts
// Run it on a Mac. sharp cannot read the WOFF2 files the site's fonts come in,
// so the name is set in Baskerville, which macOS has. Without that font sharp
// picks another and says nothing: look at the result before committing it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { business } from "../src/business.ts";

const root = join(import.meta.dirname, "..");
const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");

/** A colour token as sRGB, since sharp cannot read oklch(). */
function color(name: string): { r: number; g: number; b: number } {
  const value = tokens.match(new RegExp(`--color-${name}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`));
  if (!value) throw new Error(`no oklch value for --color-${name}`);
  const [L, C, H] = [Number(value[1]) / 100, Number(value[2]), (Number(value[3]) * Math.PI) / 180];
  const [a, b] = [C * Math.cos(H), C * Math.sin(H)];
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channel = (linear: number) => {
    const x = Math.min(1, Math.max(0, linear));
    return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  };
  return {
    r: channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}
const hex = (name: string) =>
  "#" + Object.values(color(name)).map((v) => v.toString(16).padStart(2, "0")).join("");

const logo = await sharp(join(root, "src/assets/logo-hands.jpg"))
  .extract({ left: 90, top: 90, width: 595, height: 810 })
  .resize({ height: 530 })
  .toBuffer();

const name = await sharp({
  text: {
    text: `<span foreground="${hex("accent")}">${business.name.replace(" Massage", "\nMassage")}</span>`,
    font: "Baskerville SemiBold 84",
    rgba: true,
  },
})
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
