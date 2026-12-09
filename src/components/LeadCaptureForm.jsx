import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Send, CheckCircle } from "lucide-react";
import TurnstileWidget from "@/components/security/TurnstileWidget";
import { trackMetaEvent } from "@/lib/metaEvents";

const projectTypes = [
  "Custom Home",
  "Kitchen Remodel",
  "Bathroom Renovation",
  "Room Addition",
  "Outdoor Living",
  "Other",
];

const inputClass = "w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 text-base";

export default function LeadCaptureForm({ source = "Website", onSuccess }) {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", address: "", project_type: "", message: "",
  });
  const [smsConsent, setSmsConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaRequired, setCaptchaRequired] = useState(false);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // Prevent double-submits
    if (honeypot) return; // Honeypot filled — silently drop the bot submission
    setError("");

    if (captchaRequired && !captchaToken) {
      setError("Please complete the quick verification below before sending.");
      return;
    }

    setLoading(true);

    try {
      // Verify the visitor before anything is written to the database.
      let captchaPass = null;
      if (captchaRequired) {
        const verification = await base44.functions.invoke("verifyCaptcha", {
          token: captchaToken,
          email: form.email,
        });
        if (!verification?.data?.success) {
          setCaptchaToken("");
          setCaptchaResetKey((key) => key + 1);
          setError("We couldn't verify that you're human. Please try again.");
          return;
        }
        captchaPass = verification.data.pass || null;
      }

      const record = await base44.entities.Lead.create({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        project_type: form.project_type,
        message: smsConsent
          ? `${form.message}${form.message ? "\n\n" : ""}[SMS consent: yes]`
          : form.message,
        source,
        status: "new",
        captcha_pass: captchaPass || undefined,
      });

      base44.analytics.track({
        eventName: "lead_captured",
        properties: { source, project_type: form.project_type },
      });

      trackMetaEvent("Lead", {
        content_name: "Contact form",
        content_category: form.project_type || "general",
      });

      // Fire Google Ads conversion pixel (best-effort — never block success)
      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", {
          value: 75,
          currency: "USD",
          lead_source: source,
        });
        window.gtag("event", "estimate_inquiry_submitted", {
          lead_source: source,
        });
        window.gtag("event", "conversion", {
          send_to: "AW-17864041271/oJthCNukv4IdELfGnsZC",
          value: 75,
          currency: "USD",
          transaction_id: record?.id,
        });
      }

      // Fire-and-forget Formspree email notification — do NOT await, do NOT let it break submit
      fetch("https://formspree.io/f/xeeranrd", {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source,
          sms_consent: smsConsent ? "yes" : "no",
          _gotcha: honeypot,
        }),
      }).catch(() => { /* ignore — lead is already saved */ });

      setSubmitted(true);
      if (onSuccess) onSuccess(form);
    } catch (err) {
      console.error("Lead submission failed:", err);
      setError(
        "Something went wrong sending your request. Please try again, or call us directly at (844) 351-4154."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-50 rounded-full mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-[#1E2D3D] mb-2">We got your message!</h3>
        <p className="text-slate-500 text-sm">We'll be in touch within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Full Name *</label>
          <input
            type="text" required value={form.name}
            onChange={e => update("name", e.target.value)}
            className={inputClass} placeholder="John Doe"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Phone</label>
          <input
            type="tel" value={form.phone}
            onChange={e => update("phone", e.target.value)}
            className={inputClass} placeholder="(601) 123-4567"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Email Address *</label>
        <input
          type="email" required value={form.email}
          onChange={e => update("email", e.target.value)}
          className={inputClass} placeholder="john@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Project Address</label>
        <input
          type="text" value={form.address}
          onChange={e => update("address", e.target.value)}
          className={inputClass} placeholder="123 Main St, Brandon, MS"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Type of Project *</label>
        <select
          required value={form.project_type}
          onChange={e => update("project_type", e.target.value)}
          className={inputClass}
        >
          <option value="">Select a project type</option>
          {projectTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">Tell us about your project</label>
        <textarea
          rows={4} value={form.message}
          onChange={e => update("message", e.target.value)}
          className={`${inputClass} resize-none`}
          placeholder="Describe your project, timeline, budget, or any other details..."
        />
      </div>

      {/* SMS Consent */}
      <div className="flex items-start gap-3 p-4 bg-slate-50 border border-gray-200 rounded-xl">
        <input
          type="checkbox"
          id="sms-consent-lead"
          checked={smsConsent}
          onChange={e => setSmsConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-sky-500 flex-shrink-0 cursor-pointer"
        />
        <label htmlFor="sms-consent-lead" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
          I agree to receive SMS text messages from Bradley Brown Inc. regarding my quote, project updates, and customer support.{" "}
          <span className="text-slate-400">Message frequency varies. Message and data rates may apply. Reply STOP to opt out. Reply HELP for help. Consent is not a condition of purchase.</span>
        </label>
      </div>

      {/* Formspree honeypot — hidden from visitors and screen readers */}
      <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label htmlFor="lead-gotcha">Leave this field empty</label>
        <input
          id="lead-gotcha"
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <TurnstileWidget
        onToken={setCaptchaToken}
        onConfigured={setCaptchaRequired}
        resetKey={captchaResetKey}
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit" disabled={loading}
        className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 text-white font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-base"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Estimate Request"}
      </button>

      <p className="text-center text-slate-400 text-xs">
        We'll review your project and contact you within 24 hours.
      </p>
    </form>
  );
}