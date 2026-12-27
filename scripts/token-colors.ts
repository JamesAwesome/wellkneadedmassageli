// The colour tokens in sRGB, for pictures: sharp, and much else that draws an
// SVG outside a browser, cannot read oklch() and paints it black.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const tokens = readFileSync(join(import.meta.dirname, "../src/styles/tokens.css"), "utf8");

/** A colour token as sRGB. */
export function color(name: string): { r: number; g: number; b: number } {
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

/** The same, as "#rrggbb". */
export const hex = (name: string) =>
  "#" + Object.values(color(name)).map((v) => v.toString(16).padStart(2, "0")).join("");
