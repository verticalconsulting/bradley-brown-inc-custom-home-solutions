import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

// Real routes in src/App.jsx — a Service's slug does not always match its page path.
const SERVICE_PATHS: Record<string, string> = {
  "custom-homes": "/services/custom-home-building",
  additions: "/services/room-additions",
  "outdoor-living": "/services/outdoor-living",
  renovations: "/services",
};

function parsePrice(value?: string): number | null {
  if (!value) return null;
  const digits = String(value).replace(/[^0-9.]/g, "");
  const amount = Number.parseFloat(digits);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

// The catalog feed is identical for every caller, so hold each requested page
// briefly instead of re-reading Service on every request.
const CACHE_TTL_MS = 60_000;
const pageCache = new Map<string, { page: any; readAt: number }>();

async function readServicePage(base44: any, limit: number, cursor: string | null) {
  const key = `${limit}:${cursor || ""}`;
  const cached = pageCache.get(key);
  if (cached && Date.now() - cached.readAt < CACHE_TTL_MS) return cached.page;

  const page = await base44.asServiceRole.entities.Service.list({
    limit,
    ...(cursor ? { cursor } : {}),
  });
  if (pageCache.size >= 100) {
    const oldest = pageCache.keys().next().value;
    if (oldest !== undefined) pageCache.delete(oldest);
  }
  pageCache.set(key, { page, readAt: Date.now() });
  return page;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const appUrl = typeof body?.app_url === "string" ? body.app_url.trim() : "";
    if (!appUrl.startsWith("https://")) {
      return Response.json({ error: "app_url must be an https URL" }, { status: 400 });
    }

    const base = appUrl.replace(/\/+$/, "");
    const currency = body?.currency_code || "USD";
    const cursor = body?.cursor || null;
    const limit = Math.min(Math.max(Number(body?.limit) || 100, 1), 500);

    const page = await readServicePage(base44, limit, cursor);

    const items = (page.items || [])
      .map((service) => {
        const price = parsePrice(service.starting_price);
        const image = service.image_url;
        // Meta rejects an item with no usable price or a non-https image, so leave it out.
        if (service.active === false || !price) return null;
        if (typeof image !== "string" || !image.startsWith("https://")) return null;

        const title = String(service.name || "").slice(0, 200);
        return {
          id: service.id,
          title,
          description: String(service.description || service.short_description || title).slice(0, 9999),
          availability: "available for order",
          condition: "new",
          price,
          currency,
          link: `${base}${SERVICE_PATHS[service.slug] || "/services"}`,
          image_link: image,
          brand: "Bradley Brown Inc.",
          product_type: "Home Services",
        };
      })
      .filter(Boolean);

    return Response.json({
      items,
      next_cursor: page.next_cursor || null,
      watch_entities: ["Service"],
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}