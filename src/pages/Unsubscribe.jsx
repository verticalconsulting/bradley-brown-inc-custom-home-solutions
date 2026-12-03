import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/render/image/public/base44-prod/public/699c758479c46f0580553750/0990d7b76_bradleybrowninc-logo2.png?width=336&height=140&quality=100&format=webp";

const primaryLinkClasses =
  "inline-flex items-center justify-center min-h-[48px] px-6 rounded bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity";

// The web editor frames the page; the native editor serves a preview host.
const isEditorPreview = () =>
  window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);

export default function Unsubscribe() {
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

    // In the editor preview there is no real token: show the confirmation
    // without sending anything, so the owner sees the real page.
    if (!token) {
      setStatus(isEditorPreview() ? "preview" : "invalid");
      return;
    }

    let active = true;
    setStatus("checking");

    fetch("/api/app-emails/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        if (!active) return;
        if (res.ok) setStatus("success");
        else if (res.status === 400) setStatus("invalid");
        else setStatus("error");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>Email Preferences | Bradley Brown Inc.</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg bg-card border border-border rounded-lg shadow-sm px-6 py-10 md:px-10 md:py-12 text-center">
          <Link to="/" className="inline-block mb-8" aria-label="Bradley Brown Inc. home">
            <img
              src={LOGO_URL}
              alt="Bradley Brown Inc."
              width="167"
              height="70"
              className="h-11 w-auto object-contain mx-auto"
            />
          </Link>

          <div aria-live="polite" className="space-y-4">
            {status === "checking" && (
              <>
                <Loader2 className="w-9 h-9 mx-auto text-primary animate-spin" aria-hidden="true" />
                <h1 className="text-2xl font-heading font-bold text-foreground">
                  Updating your email preferences
                </h1>
                <p className="text-sm text-muted-foreground">
                  One moment while we process your request.
                </p>
              </>
            )}

            {(status === "success" || status === "preview") && (
              <>
                <CheckCircle2 className="w-10 h-10 mx-auto text-primary" aria-hidden="true" />
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
                  You're unsubscribed
                </h1>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  You won't receive marketing emails from Bradley Brown Inc. anymore.
                  Transactional emails, like receipts and password resets, will still arrive.
                </p>
                {status === "preview" && (
                  <p>
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border border-border rounded px-2 py-1">
                      Preview
                    </span>
                  </p>
                )}
                <div className="pt-2">
                  <Link to="/" className={primaryLinkClasses}>
                    Back to bradleybrowninc.com
                  </Link>
                </div>
              </>
            )}

            {status === "invalid" && (
              <>
                <AlertTriangle className="w-10 h-10 mx-auto text-accent" aria-hidden="true" />
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
                  This unsubscribe link isn't valid
                </h1>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  The link may be incomplete or has expired. Open the unsubscribe link in the
                  most recent email we sent, or contact us and we'll remove you by hand.
                </p>
                <div className="pt-2">
                  <Link to="/contact" className={primaryLinkClasses}>
                    Contact us
                  </Link>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <AlertTriangle className="w-10 h-10 mx-auto text-accent" aria-hidden="true" />
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
                  We couldn't complete that
                </h1>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  Something went wrong on our end. Please try again.
                </p>
                <div className="pt-2">
                  <Button
                    onClick={() => setAttempt((value) => value + 1)}
                    className="min-h-[48px] px-6 bg-primary text-primary-foreground hover:opacity-90"
                  >
                    Try again
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="pb-8 px-4 text-center text-xs text-muted-foreground">
        Bradley Brown Inc. · 104 Tiffany Drive, Brandon, MS 39042
      </footer>
    </div>
  );
}