import { secrets } from "base44:runtime";

const encoder = new TextEncoder();
const PASS_MAX_AGE_MS = 30 * 60 * 1000;
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function getSecret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

async function sign(payload, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function captchaConfigured() {
  return Boolean(getSecret("TURNSTILE_SITE_KEY") && getSecret("TURNSTILE_SECRET_KEY"));
}

/** Verifies a Cloudflare Turnstile token. True only for a confirmed human token. */
export async function verifyTurnstile(token, remoteIp) {
  const secret = getSecret("TURNSTILE_SECRET_KEY");
  if (!secret || !token) return false;

  const form = new URLSearchParams();
  form.append("secret", secret);
  form.append("response", token);
  if (remoteIp) form.append("remoteip", remoteIp);

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[captcha] Turnstile siteverify HTTP", res.status);
      return false;
    }
    const data = await res.json();
    if (data?.success !== true) {
      console.warn("[captcha] Turnstile rejected token:", (data?.["error-codes"] || []).join(","));
      return false;
    }
    return true;
  } catch (error) {
    console.error("[captcha] Turnstile verification error:", error.message);
    return false;
  }
}

/**
 * Short-lived signed proof that a Turnstile token was verified for this email.
 * Stored on the submission so the downstream automation can confirm the record
 * came through the protected form without re-using a single-use token.
 */
export async function createCaptchaPass(email) {
  const secret = getSecret("TURNSTILE_SECRET_KEY");
  if (!secret) return null;
  const payload = `${String(email || "").trim().toLowerCase()}|${Date.now()}`;
  return `${payload}|${await sign(payload, secret)}`;
}

/**
 * Validates the pass above. When captcha is not configured the check is skipped
 * so legacy submissions keep flowing.
 */
export async function isValidCaptchaPass(pass) {
  const secret = getSecret("TURNSTILE_SECRET_KEY");
  if (!secret) return true;
  if (!pass || typeof pass !== "string") return false;

  const [email, timestamp, signature] = pass.split("|");
  if (!email || !timestamp || !signature) return false;

  const expected = await sign(`${email}|${timestamp}`, secret);
  if (signature !== expected) return false;

  const age = Date.now() - Number(timestamp);
  return Number.isFinite(age) && age >= 0 && age < PASS_MAX_AGE_MS;
}