# SEO / AEO / GEO onboarding — bradleybrowninc.com

Run date: 2026-12-17. Stack: Base44 (Vite + React SPA, platform-managed prerender, custom domain on Cloudflare).

## Baseline measured today

| Check | Result |
| --- | --- |
| Prerendered HTML (browser UA) | Home 28.9 KB, service page 29.5 KB, one H1 each — rendering gate passes |
| Canonical tags | Present on every URL checked; https, non-www, lowercase, no trailing slash |
| Structured data | Organization, WebSite, BreadcrumbList (3 items), GeneralContractor |
| robots.txt | Served, allows public pages, disallows admin routes, declares the sitemap |
| Sitemap | `/sitemap.xml` is an index pointing at `/functions/sitemap`; includes services, blog posts, published jobsites |
| llms.txt | Served at `/llms.txt` (platform-generated) |
| Base44 SEO score | 100/100, 0 failing checks, 0 warnings |
| Non-browser fetch | HTTP 403 Cloudflare interstitial for curl, Googlebot UA and GPTBot UA from this network; 200 for a browser UA. Crawler access could not be verified from here. |

## What already passed

- One H1 per page, breadcrumb schema on inner pages, answer-first copy on service pages (`aiAnswerFirstContent`).
- Service pages emit their own title, description, canonical and schema through the shared service page layout.
- 404 page sets `noindex, follow` and `prerender-status-code: 404`.
- `public/robots.txt` and `public/sitemap.xml` exist, but the platform serves its own copies of both paths, so editing the files does not change the live output.

## Fixed in code today

1. **Invalid business schema was live on every page.** `index.html` shipped `"@type": "104 Tiffany Drive"` as the address type, with no street address, a `www` URL and a string `areaServed`. Replaced with a valid `GeneralContractor` entity: `PostalAddress` (104 Tiffany Drive, Brandon, MS 39042, US), canonical URL, telephone, image, `areaServed` (Brandon, Madison, Rankin County), `sameAs` (Facebook, Instagram).
2. **Social share images were not usable.** `og:image` pointed at `/og-image.jpg`, which returns HTML (the SPA fallback), and the meta component fell back to the `/functions/og` endpoint, which returns SVG — Facebook, LinkedIn and X do not render SVG. Both now use a 1200×630 JPEG brand card, with `og:image:width/height/alt`, `og:site_name`, and matching Twitter tags.
3. **Broken call link on the 404 page.** The phone button had `href="tel:******"` (masked number). Now the real number.
4. **Duplicate business entities.** The static schema and the app's `Organization` schema now share `@id: https://bradleybrowninc.com/#organization` so search engines merge them instead of reporting two businesses.

## Owner actions (dashboard only, cannot be changed from code)

1. **Marketing > SEO & GEO > Advanced settings → "Automatic titles and descriptions".** This is on and replaces the tags the app writes. Live output today:
   - `/about` → title `About | Bradley Brown Inc. - Custom Home Builder`, description `About on Bradley Brown Inc. - Custom Home Builder. Bradley Brown Inc.`
   - `/services/custom-home-building` → title truncated mid-word at 60 characters.
   Turn it off, then view source on one page to confirm the app's own titles and descriptions ship (e.g. "Custom Home Building in Brandon, MS").
2. **Marketing > SEO & GEO > Meta tags.** Set these routes to Not searchable: Agent Chat, Leads, CRM, SEO Dashboard, Blog Admin, Site Images, Conversion Dashboard, Funnel Analysis, TikTok Sync, Account Settings, Jobsite Check-in, Projects Admin. They are currently listed as public pages.
3. **llms.txt.** The platform-generated file links every page to `https://bradley-home-pro.base44.app/...` rather than the custom domain, and lists redirect aliases (`/quote`, `/contactform`, `/projects`) and admin tools. Nothing in app code can override this path. Check whether Advanced settings accepts a custom file; if not, AI answers will keep citing the Base44 host.
4. **Crawler access.** Confirm in Search Console (URL inspection, Crawl stats) that Google receives 200s, and review Cloudflare bot-fight / verified-bot settings. A 403 to AI crawlers means zero AI-search visibility regardless of content quality.
5. **After the next publish:** resubmit the sitemap in Google Search Console and add the site to Bing Webmaster Tools (Bing feeds several AI assistants).

## Open item, not changed

Anonymous 404 hits are not recorded: the 404 page looks up an existing `NotFoundLog` row before creating one, but that entity's read rule is admin-only, so the lookup fails and the handler stops. Redirect-map data therefore only accumulates for signed-in admins. Fixing it means either a create-first write path or a service-role lookup, which changes data-write behaviour and should be a deliberate decision.

## Monthly follow-up

Search Console coverage and queries, top 404s into `lib/redirectMap.js`, Core Web Vitals regressions, and the AI Visibility panel's prompt spot check.
