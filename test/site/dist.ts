// Reads the built site in dist/, for the tests beside this file.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";

export const dist = join(import.meta.dirname, "../../dist");
export const origin = "https://wellkneadedmassageli.com";

export const htmlFiles = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => f.endsWith(".html"));
export const urlPath = (file: string) => (file === "index.html" ? "/" : "/" + file.replace(/\.html$/, ""));
export const load = (file: string) => parseHTML(readFileSync(join(dist, file), "utf8")).document;

/** An element's text as a reader sees it, with runs of space made one. */
export const clean = (e: Element | null | undefined) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();

/**
 * All the text in an element, with a space between one piece and the next. For
 * a search by whole words: textContent runs "<h3>Our reviews</h3><p>How" together.
 */
export function spaced(e: Element): string {
  const pieces = (node: Node): string[] =>
    node.nodeType === 3 ? [node.textContent ?? ""] : [...node.childNodes].flatMap(pieces);
  return pieces(e).join(" ").replace(/\s+/g, " ").trim();
}

/** Every key and value in structured data, however deep. */
export function entriesOf(value: unknown): [string, unknown][] {
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, v]) => [[key, v] as [string, unknown], ...entriesOf(v)]);
}

export const jsonLd = (doc: Document) =>
  [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!) as unknown);
