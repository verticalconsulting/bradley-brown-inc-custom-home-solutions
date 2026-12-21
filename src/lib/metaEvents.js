import { base44 } from "@/api/base44Client";

/**
 * Fire a Meta standard event from the browser (fbq) and through Base44's
 * server-side relay at the same time, sharing one event_id so Meta counts the
 * conversion once even when the browser copy is blocked.
 *
 * `details` must never contain personal data (email, phone, name, address).
 */
export function trackMetaEvent(eventName, details = {}) {
  const eventId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${eventName}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", eventName, details, { eventID: eventId });
  }

  base44.analytics.track({
    eventName,
    properties: {
      ...details,
      _meta: {
        event_id: eventId,
        ...((typeof window !== "undefined" && window.__b44MetaCtx?.()) || {}),
      },
    },
  });
}