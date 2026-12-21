import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const SITE_URL = "https://bradleybrowninc.com";

// Canonical static pages — only URLs that return HTTP 200 (no redirects)
const STATIC_PAGES = [
  { url: "/", priority: "1.0", changefreq: "weekly" },
  { url: "/services", priority: "0.9", changefreq: "monthly" },
  { url: "/service-area", priority: "0.8", changefreq: "monthly" },
  { url: "/services/custom-home-building", priority: "0.8", changefreq: "monthly" },
  { url: "/services/kitchen-remodeling", priority: "0.8", changefreq: "monthly" },
  { url: "/services/bathroom-remodeling", priority: "0.8", changefreq: "monthly" },
  { url: "/services/room-additions", priority: "0.8", changefreq: "monthly" },
  { url: "/services/outdoor-living", priority: "0.8", changefreq: "monthly" },
  { url: "/services/barndominiums", priority: "0.8", changefreq: "monthly" },
  { url: "/services/emergency-repairs", priority: "0.8", changefreq: "monthly" },
  { url: "/portfolio", priority: "0.8", changefreq: "weekly" },
  { url: "/projects/historic-home-restoration", priority: "0.7", changefreq: "monthly" },
  { url: "/projects/barndominium-office-shop-brandon-ms", priority: "0.7", changefreq: "monthly" },
  { url: "/about", priority: "0.7", changefreq: "monthly" },
  { url: "/contact", priority: "0.8", changefreq: "monthly" },
  { url: "/pricing", priority: "0.8", changefreq: "monthly" },
  { url: "/remodeling-brandon-ms", priority: "0.9", changefreq: "monthly" },
  { url: "/remodeling-ms", priority: "0.8", changefreq: "monthly" },
  { url: "/custom-home-builder-brandon-ms", priority: "0.9", changefreq: "monthly" },
  { url: "/bathroom-remodeling-brandon-ms", priority: "0.8", changefreq: "monthly" },
  { url: "/madison-ms-home-remodeling", priority: "0.8", changefreq: "monthly" },
  { url: "/custom-home-builder-madison-ms", priority: "0.8", changefreq: "monthly" },
  { url: "/outdoor-living-madison-ms", priority: "0.8", changefreq: "monthly" },
  { url: "/protips", priority: "0.8", changefreq: "weekly" },
  { url: "/estimate", priority: "0.9", changefreq: "monthly" },
  { url: "/legal", priority: "0.3", changefreq: "yearly" },
];

const escapeXml = (value) =>
  String(value).replace(
    /[<>&'"]/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[char])
  );

const dayOf = (value, fallback) => String(value || fallback).split("T")[0];

const buildSitemap = (blogPosts = [], jobsites = []) => {
  const today = new Date().toISOString().split("T")[0];

  const urlEntries = [
    ...STATIC_PAGES.map(page => `
  <url>
    <loc>${SITE_URL}${page.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`),
    ...blogPosts.filter(b => b.slug).map(b => `
  <url>
    <loc>${SITE_URL}/protips/${escapeXml(b.slug)}</loc>
    <lastmod>${dayOf(b.updated_date || b.created_date, today)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`),
    ...jobsites.filter(j => j.slug).map(j => `
  <url>
    <loc>${SITE_URL}/jobsites/${escapeXml(j.slug)}</loc>
    <lastmod>${dayOf(j.updated_date || j.published_date || j.created_date, today)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`)
  ].join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urlEntries}
</urlset>`;
};

const xmlResponse = (xml) =>
  new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": "public, max-age=3600",
    },
  });

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Content lookups are optional: a database hiccup must never take the
    // sitemap down, or crawlers record the whole site as unreachable.
    const [blogPosts, jobsites] = await Promise.all([
      base44.asServiceRole.entities.BlogPost
        .filter({ published: true })
        .catch(() => []),
      base44.asServiceRole.entities.JobCheckin
        .filter({ status: "published" })
        .catch(() => []),
    ]);

    return xmlResponse(buildSitemap(blogPosts || [], jobsites || []));
  } catch (error) {
    console.error("[sitemap] Serving static pages only:", error?.message);
    return xmlResponse(buildSitemap());
  }
});