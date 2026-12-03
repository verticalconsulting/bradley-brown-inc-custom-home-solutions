import { secrets } from "base44:runtime";
import {
  captchaConfigured,
  verifyTurnstile,
  createCaptchaPass,
} from "../../shared/captcha.ts";

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));

    // The browser asks for the public site key so it is configured in one place.
    if (body?.action === "config") {
      let siteKey = null;
      try {
        siteKey = secrets.get("TURNSTILE_SITE_KEY") || null;
      } catch {
        siteKey = null;
      }
      return Response.json({ site_key: siteKey, configured: Boolean(siteKey) });
    }

    const token = typeof body?.token === "string" ? body.token : "";
    if (!token || token.length > 4096) {
      return Response.json({ success: false, configured: captchaConfigured() }, { status: 400 });
    }

    const forwarded = req.headers.get("x-forwarded-for") || "";
    const remoteIp = forwarded.split(",")[0].trim() || undefined;

    const passed = await verifyTurnstile(token, remoteIp);
    if (!passed) {
      return Response.json({ success: false });
    }

    const pass = await createCaptchaPass(body?.email);
    return Response.json({ success: true, pass });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}