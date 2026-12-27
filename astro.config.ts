import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// URLs have no trailing slash: the old site's /table-talk-society must keep
// answering 200 at that exact path. `format: "file"` writes
// table-talk-society.html, and wrangler.jsonc's html_handling serves it
// without the extension. test/site/serve.test.ts holds this in place.
export default defineConfig({
  site: "https://wellkneadedmassageli.com",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [sitemap()],
});
