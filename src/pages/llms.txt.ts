import type { APIRoute } from "astro";
import { buildLlmsTxt } from "../llms";
import { getServices } from "../services";

export const GET: APIRoute = async () =>
  new Response(buildLlmsTxt(await getServices()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
