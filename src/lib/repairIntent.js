// Remembers that a service box on the home page was clicked, so the page it
// opens can play the carpenter repair. Memory is the primary store (works even
// when the browser blocks sessionStorage); storage is only a backup for reloads.
const KEY = "bb_repair_target";
const TTL_MS = 20000;

let pending = null;

export function setRepairIntent(path) {
  pending = { path, at: Date.now() };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(pending));
  } catch {
    // storage blocked — the in-memory intent still covers this navigation
  }
}

export function takeRepairIntent(pathname) {
  let intent = pending;
  pending = null;
  if (!intent) {
    try {
      intent = JSON.parse(sessionStorage.getItem(KEY) || "null");
    } catch {
      intent = null;
    }
  }
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  if (!intent || intent.path !== pathname) return null;
  if (Date.now() - intent.at > TTL_MS) return null;
  return intent;
}