import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One file per service. The file name is the service's id in src/business.ts;
// src/services.ts fails the build if the two do not match.
const services = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/services" }),
  schema: z.object({
    title: z.string().min(10).max(65),
    description: z.string().min(50).max(160),
    summary: z.string().trim().min(1),
    ownPage: z.boolean().default(false), // true when the service has a page at /services/<id>
  }),
});

export const collections = { services };
