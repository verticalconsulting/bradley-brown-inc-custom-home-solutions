// First-touch attribution for quote requests: which ad, site or page brought the
// visitor in. Campaign parameters are kept for 90 days; the landing page is
// remembered for the visit.
const STORE_KEY = "bb_attribution";
const LANDING_KEY = "bb_landing_page";
const TTL_MS = 90 * 24 * 60 * 60 * 1000;
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"];

const read = (store, key) => {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
};

const write = (store, key, value) => {
  try {
    store.setItem(key, value);
  } catch {
    // storage blocked — attribution simply comes back empty
  }
};

export function initAttribution() {
  if (typeof window === "undefined") return;

  if (!read(sessionStorage, LANDING_KEY)) {
    write(sessionStorage, LANDING_KEY, window.location.pathname);
  }

  const params = new URLSearchParams(window.location.search);
  const tagged = {};
  UTM_FIELDS.forEach((field) => {
    const value = params.get(field);
    if (value) tagged[field] = value;
  });

  if (Object.keys(tagged).length) {
    write(
      localStorage,
      STORE_KEY,
      JSON.stringify({
        ...tagged,
        referrer: document.referrer || "",
        landing_page: window.location.pathname,
        at: Date.now(),
      })
    );
  }
}

export function getAttribution() {
  let stored = null;
  try {
    stored = JSON.parse(read(localStorage, STORE_KEY) || "null");
  } catch {
    stored = null;
  }
  const fresh = stored && Date.now() - stored.at < TTL_MS ? stored : null;

  return {
    source_page: window.location.pathname,
    landing_page: fresh?.landing_page || read(sessionStorage, LANDING_KEY) || window.location.pathname,
    referrer: fresh?.referrer || document.referrer || "",
    utm_source: fresh?.utm_source,
    utm_medium: fresh?.utm_medium,
    utm_campaign: fresh?.utm_campaign,
    utm_content: fresh?.utm_content,
    utm_term: fresh?.utm_term,
    gclid: fresh?.gclid,
    device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
  };
}