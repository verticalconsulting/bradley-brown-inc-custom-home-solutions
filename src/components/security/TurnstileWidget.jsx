import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Turnstile failed to load")));
      return;
    }
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Turnstile failed to load"));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Cloudflare Turnstile widget. Reports the token up via onToken and whether
 * protection is active via onConfigured, so the form can require it.
 */
export default function TurnstileWidget({ onToken, onConfigured, resetKey = 0, theme = "light" }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenHandler = useRef(onToken);
  const configHandler = useRef(onConfigured);
  const [siteKey, setSiteKey] = useState(null);

  tokenHandler.current = onToken;
  configHandler.current = onConfigured;

  useEffect(() => {
    let active = true;
    base44.functions
      .invoke("verifyCaptcha", { action: "config" })
      .then((res) => {
        if (!active) return;
        const key = res?.data?.site_key || null;
        setSiteKey(key);
        configHandler.current?.(Boolean(key));
      })
      .catch(() => {
        if (!active) return;
        setSiteKey(null);
        configHandler.current?.(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          callback: (token) => tokenHandler.current?.(token || ""),
          "expired-callback": () => tokenHandler.current?.(""),
          "error-callback": () => tokenHandler.current?.(""),
        });
      })
      .catch(() => {
        configHandler.current?.(false);
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch { /* widget already gone */ }
      }
      widgetIdRef.current = null;
    };
  }, [siteKey, resetKey, theme]);

  if (!siteKey) return null;

  return <div ref={containerRef} className="mt-1" />;
}