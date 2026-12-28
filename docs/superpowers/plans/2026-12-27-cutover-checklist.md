# Domain cutover checklist

Moving `wellkneadedmassageli.com` from the old host to this site on Cloudflare. Nothing here is done by an agent without the maintainer's approval for that step, and the cutover itself needs the owner's explicit go-ahead. DNS for the domain is already on Cloudflare; only where the web addresses point changes.

## What was found beforehand (read-only, 2026-12-27)

- The old site's sitemap lists two pages: `/` and `/table-talk-society`. Both exist on the new site at the same paths.
- `www` redirects to the apex. The old host answers plain `http://` without redirecting to `https://`.
- The apex and `www` web records are proxied through Cloudflare to the old host.
- Mail for the domain is handled by Cloudflare Email Routing (MX and SPF records). A `google-site-verification` TXT record exists. None of these may change.
- On the new site: `/` and `/table-talk-society` answer 200; `/sitemap.xml` redirects to `/sitemap-index.xml`; a trailing slash redirects to the path without it; unknown paths answer 404 with the site's own page.

## 1. Before the day

- [ ] The owner has read every page on the production workers.dev address and said the copy, prices, hours and photographs are right.
- [ ] The owner says how the practice's listings should link: each Google Business Profile and booking listing to its studio page, or to the home page.
- [ ] The owner says whether the old site's contact form brings real enquiries. The new site has no form: it offers booking online, calling and texting. If the form matters, decide what replaces it before the move.
- [ ] Check the pages in Safari, Firefox and on a real iPhone and Android phone.
- [ ] Run a page of each kind (home, a studio, a service) through Google's Rich Results Test and fix anything it reports.
- [ ] In the Cloudflare dashboard, write down the current web records for the apex and `www` exactly (type, name, content, proxied or not). This is the rollback.
- [ ] Confirm the old hosting plan stays paid for at least two weeks after the move.
- [ ] Decide the time: a weekday morning, not a Saturday, so problems are seen and fixed in working hours.

## 2. The change (one pull request, then two dashboard steps)

- [ ] Pull request: add the custom domains to `wrangler.jsonc` (`routes` with `custom_domain: true` for the apex and for `www`), and update the comments there and in `public/_headers` that say the domain has not moved. The `X-Robots-Tag: noindex` rule stays: it applies to workers.dev hosts only, so the real domain is indexable and the workers.dev addresses stay out of search.
- [ ] Check Cloudflare's current documentation for Workers custom domains before merging: a custom domain cannot be created while another record holds the same name, so the old apex and `www` web records are removed first (dashboard step, maintainer). Expect a short gap between removing the old records and the deploy finishing; do both within a few minutes.
- [ ] Merge the pull request. The deploy job attaches the domains.
- [ ] Add a redirect from `www` to the apex (a Cloudflare redirect rule, maintainer), so one address is canonical as before. If the apex certificate is slow to issue, wait: do not switch proxying off.
- [ ] Make sure "Always Use HTTPS" is on for the zone, so `http://` now redirects.
- [ ] Set up Cloudflare Web Analytics for the real hostname (maintainer's approval; decided 2026-12-27 to wait for this step). Adding its script is its own pull request, with the no-JavaScript test narrowed to allow exactly that script.
- [ ] Leave MX, SPF and verification TXT records untouched. Compare the DNS record list before and after.

## 3. Checks straight after

- [ ] `https://wellkneadedmassageli.com/` and `/table-talk-society` answer 200 with the new pages.
- [ ] `http://` and `www` variants of both end at the `https://` apex address in one or two redirects.
- [ ] `/farmingdale`, `/wantagh`, `/services`, `/about`, `/llms.txt`, `/sitemap-index.xml` and `/robots.txt` answer 200; a made-up path answers 404.
- [ ] No `X-Robots-Tag: noindex` header on the real domain; it is still present on the workers.dev address.
- [ ] Each Book button opens the right studio's booking listing; the phone and text links work on a phone.
- [ ] Send a test message to an address at the domain and confirm it arrives.
- [ ] Cloudflare's bot protection is not challenging search and AI crawlers: fetch a page with a few crawler user agents and confirm 200.

## 4. In the following days

- [ ] Submit the sitemap in Google Search Console and Bing Webmaster Tools; request indexing of the home and Farmingdale pages.
- [ ] Point each Google Business Profile and booking listing at the address agreed in step 1.
- [ ] Watch Search Console for crawl errors and for the old pages' rankings for a week.
- [ ] Three to four weeks on, rerun the AI-visibility prompts: a fresh chat for every prompt, three runs each.
- [ ] When the owner is satisfied, cancel the old hosting plan. Keep the domain registration wherever it is; only hosting ends.

## Rollback

If the new site misbehaves on the real domain: remove the custom domains from the Worker (dashboard), recreate the two web records written down in step 1, and revert the pull request. The old site is back as soon as DNS answers, since the zone never left Cloudflare. Mail is unaffected either way.
