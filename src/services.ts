import { business, canonicalUrl, priceProblems, servicePath, type Service } from "./business";

// Each service's facts live in src/business.ts and its writing in
// src/content/services/<id>.md. This joins the two, and refuses a mismatch.

export interface ServiceProse {
  id: string; // the file name, without .md
  title: string;
  description: string;
  summary: string;
  ownPage: boolean;
}

export interface ServiceEntry extends Service {
  prose: ServiceProse;
  path: string;
}

/** A service's full URL: its own page, or its place on the services page. */
export function serviceUrl(entry: ServiceEntry): string {
  // entry.path is a page, or an anchor on one; canonicalUrl takes only the page.
  const [page, anchor] = entry.path.split("#");
  return anchor ? `${canonicalUrl(page)}#${anchor}` : canonicalUrl(page);
}

function repeated(ids: readonly string[]): string[] {
  return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
}

/** Pure. Throws an Error naming every id that has facts and no prose, prose and no facts, appears twice, or has malformed prices. */
export function joinServices(facts: readonly Service[], prose: readonly ServiceProse[]): ServiceEntry[] {
  const factIds: string[] = facts.map((s) => s.id);
  const proseById = new Map(prose.map((p) => [p.id, p]));
  const problems = [
    ...factIds.filter((id) => !proseById.has(id)).map((id) => `"${id}" has facts and no prose`),
    ...[...proseById.keys()].filter((id) => !factIds.includes(id)).map((id) => `"${id}" has prose and no facts`),
    ...repeated(factIds).map((id) => `"${id}" appears twice in the facts`),
    ...repeated(prose.map((p) => p.id)).map((id) => `"${id}" appears twice in the prose`),
  ];
  if (problems.length > 0) {
    throw new Error(`src/business.ts and src/content/services/ do not match: ${problems.join("; ")}`);
  }
  const badPrices = facts.flatMap(priceProblems);
  if (badPrices.length > 0) throw new Error(`src/business.ts: ${badPrices.join("; ")}`);
  return facts.map((service) => {
    const found = proseById.get(service.id)!;
    return { ...service, prose: found, path: servicePath(service, found.ownPage) };
  });
}

/** Reads the collection and joins it. Order follows business.services. */
export async function getServices(): Promise<ServiceEntry[]> {
  // Imported here, not at the top: astro:content exists only inside Astro, and
  // the unit tests load this module without it.
  const { getCollection } = await import("astro:content");
  const entries = await getCollection("services");
  return joinServices(
    business.services,
    entries.map(({ id, data }) => ({ id, ...data })),
  );
}
