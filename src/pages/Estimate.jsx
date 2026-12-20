import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link, useNavigate } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import StepIndicator from "@/components/quote/StepIndicator";
import ProjectTypeStep from "@/components/quote/ProjectTypeStep";
import ProjectDetailsStep from "@/components/quote/ProjectDetailsStep";
import DesignInspirationStep from "@/components/quote/DesignInspirationStep";
import ContactStep from "@/components/quote/ContactStep";
import EstimateResult from "@/components/quote/EstimateResult";
import LeadCaptureForm from "@/components/LeadCaptureForm";
import { trackMetaEvent } from "@/lib/metaEvents";
import { getAttribution } from "@/lib/attribution";
import { ChevronLeft, ChevronRight, Sparkles, Phone, CalendarClock } from "lucide-react";

const STEPS = ["Project Type", "Details", "Design Inspiration", "Your Info", "Estimate"];
const RESULT_STEP = 4;

const leadProjectTypeMap = {
  custom_home: "Custom Home",
  renovation: "Other",
  addition: "Room Addition",
  outdoor: "Outdoor Living",
  other: "Other",
};

const initialData = {
  project_type: "",
  location: "",
  square_footage_estimate: "",
  budget_range: "",
  timeline: "",
  description: "",
  features_selected: [],
  name: "",
  email: "",
  phone: "",
  design_photo: null,
  inspiration_images: [],
  design_style_prompt: "",
  style_preset: "",
  generate_design_concept: false,
  schedule_visit: false,
};

const WIZARD_STORAGE_KEY = "estimateWizardState";

// In-memory fallback for environments where web storage is unavailable or
// ephemeral (embedded/automation browsers) — a remount still restores progress.
let wizardMemoryCache = null;

const readWizardStorage = () => {
  try {
    const saved = sessionStorage.getItem(WIZARD_STORAGE_KEY);
    if (saved) return saved;
  } catch { /* storage unavailable */ }
  return wizardMemoryCache ? JSON.stringify(wizardMemoryCache) : null;
};

const writeWizardStorage = (value) => {
  wizardMemoryCache = JSON.parse(value);
  try { sessionStorage.setItem(WIZARD_STORAGE_KEY, value); } catch { /* ignore */ }
};

const clearWizardStorage = () => {
  wizardMemoryCache = null;
  try { sessionStorage.removeItem(WIZARD_STORAGE_KEY); } catch { /* ignore */ }
};

// Restore an in-progress wizard so a remount / accidental reload
// (e.g. dismissing the native file picker) never loses the visitor's answers.
const restoreWizardState = () => {
  try {
    const saved = readWizardStorage();
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return null;
    const step =
      typeof parsed.step === "number" && parsed.step >= 0 && parsed.step < RESULT_STEP
        ? parsed.step
        : 0;
    return { step, data: { ...initialData, ...(parsed.data || {}) } };
  } catch {
    return null;
  }
};

export default function Estimate() {
  const [step, setStep] = useState(() => restoreWizardState()?.step ?? 0);
  const [data, setData] = useState(() => restoreWizardState()?.data ?? initialData);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [designConcept, setDesignConcept] = useState(null);
  const [designLoading, setDesignLoading] = useState(false);
  const [designError, setDesignError] = useState("");
  const navigate = useNavigate();
  const [utmParams, setUtmParams] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaRequired, setCaptchaRequired] = useState(false);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const utmFields = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
    const captured = utmFields
      .map((f) => (urlParams.get(f) ? `${f}=${urlParams.get(f)}` : null))
      .filter(Boolean)
      .join("&");
    if (captured) setUtmParams(captured);

    // Load planner results attached from the Renovation Planner
    const fromPlanner = urlParams.get("from") === "planner";
    if (fromPlanner) {
      try {
        const stored = sessionStorage.getItem("plannerResults");
        if (stored) {
          const { summary, project_type } = JSON.parse(stored);
          setData((d) => ({
            ...d,
            project_type: project_type || d.project_type,
            description: d.description
              ? `${d.description}\n\n${summary}`
              : summary,
          }));
          setStep(1); // jump to the Details step so the user sees the attached plan
          sessionStorage.removeItem("plannerResults");
        }
      } catch { /* ignore parse errors */ }
    }

    // Load finish package attached from the Finish Package Studio
    const fromFinishPackage = urlParams.get("from") === "finishpackage";
    if (fromFinishPackage) {
      try {
        const stored = sessionStorage.getItem("finishPackage");
        if (stored) {
          const { summary, project_type } = JSON.parse(stored);
          setData((d) => ({
            ...d,
            project_type: project_type || d.project_type,
            description: d.description
              ? `${d.description}\n\n${summary}`
              : summary,
          }));
          setStep(1);
          sessionStorage.removeItem("finishPackage");
        }
      } catch { /* ignore parse errors */ }
    }
  }, []);

  // Keep the wizard's progress persisted so it survives remounts/reloads
  useEffect(() => {
    writeWizardStorage(JSON.stringify({ step, data }));
  }, [step, data]);

  const canProceed = () => {
    if (step === 0) return !!data.project_type;
    if (step === 1) return !!data.location && !!data.description;
    if (step === 2) return true;
    if (step === 3) return !!data.name && !!data.email && (!captchaRequired || !!captchaToken);
    return true;
  };

  const handleNext = async () => {
    if (step === 0) {
      base44.analytics.track({
        eventName: "estimator_started",
        properties: { project_type: data.project_type },
      });
    }
    if (step === 3) {
      await submitAndGenerate();
    } else {
      setStep(s => s + 1);
    }
  };

  const submitAndGenerate = async () => {
    setLoading(true);
    setError("");
    setDesignError("");
    setDesignConcept(null);

    try {
      // Verify the visitor before anything is written to the database.
      let captchaPass = null;
      if (captchaRequired) {
        const verification = await base44.functions.invoke("verifyCaptcha", {
          token: captchaToken,
          email: data.email,
        });
        if (!verification?.data?.success) {
          setCaptchaToken("");
          setCaptchaResetKey((key) => key + 1);
          setError("We couldn't verify that you're human. Please complete the check and try again.");
          return;
        }
        captchaPass = verification.data.pass || null;
      }

      setStep(RESULT_STEP);

      base44.analytics.track({
        eventName: "estimate_request_submitted",
        properties: {
          project_type: data.project_type,
          location: data.location,
          budget_range: data.budget_range || null,
          has_phone: !!data.phone,
          requested_design_concept: !!data.generate_design_concept,
          requested_site_visit: !!data.schedule_visit,
        },
      });

      const scheduleNote = data.schedule_visit ? "\n\n[Schedule site visit requested]" : "";

      const [record] = await Promise.all([
        base44.entities.QuoteRequest.create({
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          project_type: data.project_type,
          location: data.location,
          square_footage_estimate: data.square_footage_estimate || undefined,
          budget_range: data.budget_range || undefined,
          timeline: data.timeline || undefined,
          description: data.description + scheduleNote + (utmParams ? `\n\nUTM: ${utmParams}` : ""),
          features_selected: data.features_selected,
          status: "new",
          design_photo_url: data.design_photo || undefined,
          inspiration_image_urls: data.inspiration_images?.length ? data.inspiration_images : undefined,
          design_style_prompt: data.design_style_prompt || undefined,
          style_preset: data.style_preset || undefined,
          captcha_pass: captchaPass || undefined,
          ...getAttribution(),
        }),
        base44.entities.Lead.create({
          name: data.name,
          email: data.email,
          phone: data.phone || "",
          project_type: leadProjectTypeMap[data.project_type] || "Other",
          message: data.description + scheduleNote + (data.location ? `\n\nLocation: ${data.location}` : "") + (data.budget_range ? `\nBudget: ${data.budget_range}` : "") + (data.timeline ? `\nTimeline: ${data.timeline}` : ""),
          source: `Estimate Page (AI Wizard)${utmParams ? ` | ${utmParams}` : ""}`,
          status: "new",
          captcha_pass: captchaPass || undefined,
        }),
      ]);

      // The lead is now safely stored. Count the conversion here instead of
      // waiting for optional AI generation, which may fail after a valid lead
      // has already been captured. transaction_id prevents accidental retries
      // from being counted twice by Google Ads.
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          value: 75,
          currency: 'USD',
          lead_source: 'ai_estimator',
        });
        window.gtag('event', 'estimate_inquiry_submitted', {
          lead_source: 'ai_estimator',
        });
        window.gtag('event', 'conversion', {
          send_to: 'AW-17864041271/oJthCNukv4IdELfGnsZC',
          value: 75,
          currency: 'USD',
          transaction_id: record?.id,
        });
      }

      trackMetaEvent("Lead", {
        content_name: "AI estimate request",
        content_category: data.project_type || "general",
      });

      // Notification delivery is best-effort and must not invalidate a saved
      // lead or block conversion measurement.
      fetch("https://formspree.io/f/xeeranrd", {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          project_type: data.project_type,
          location: data.location,
          budget_range: data.budget_range || "",
          timeline: data.timeline || "",
          description: data.description,
          features_selected: (data.features_selected || []).join(", "),
          design_concept_requested: data.generate_design_concept ? "yes" : "no",
          schedule_visit_requested: data.schedule_visit ? "yes" : "no",
          source: "Estimate Page (AI Wizard)",
        }),
      }).catch(() => { /* lead is already stored */ });

      const quoteResponse = await base44.functions.invoke("generateQuoteEstimate", {
        project_type: data.project_type,
        location: data.location,
        square_footage_estimate: data.square_footage_estimate || undefined,
        budget_range: data.budget_range || undefined,
        timeline: data.timeline || undefined,
        description: data.description,
        features_selected: [],
      });

      const result = quoteResponse?.data;

      if (!result?.success || !result?.analysis) {
        throw new Error(result?.error || "Unable to generate estimate.");
      }

      setAnalysis(result.analysis);

      let designResult = null;
      if (data.generate_design_concept && data.design_photo) {
        setDesignLoading(true);
        try {
          const designResponse = await base44.functions.invoke("generateRemodelConcept", {
            project_type: data.project_type,
            location: data.location,
            description: data.description,
            design_photo: data.design_photo,
            inspiration_images: data.inspiration_images,
            design_style_prompt: data.design_style_prompt,
            style_preset: data.style_preset,
          });
          designResult = designResponse?.data;

          if (designResult?.success) {
            setDesignConcept(designResult);
          } else {
            setDesignError(designResult?.error || "Design concept could not be created.");
          }
        } catch (designErr) {
          console.error("Design concept generation failed:", designErr);
          setDesignError("Design concept could not be created.");
        } finally {
          setDesignLoading(false);
        }
      }

      if (record?.id) {
        await base44.entities.QuoteRequest.update(record.id, {
          ai_analysis: result.analysis,
          ai_estimate: result.analysis.estimate_range,
          ai_midpoint: result.analysis.likely_midpoint || null,
          ai_finish_tier: result.analysis.finish_tier || null,
          ai_timeline: result.analysis.timeline || null,
          ai_confidence: result.analysis.confidence || null,
          design_concept_image_urls: designResult?.image_urls?.length ? designResult.image_urls : undefined,
          design_concept_prompt: designResult?.prompt_used || undefined,
        });
      }

      // Estimate generated successfully — clear saved wizard progress
      // so the next visit starts a fresh wizard instead of the old answers.
      clearWizardStorage();
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong generating your estimate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] pt-20">
      <SEOHead
        title="Get Your Free Estimate — Bradley Brown Inc. | Brandon, MS"
        description="Get a free AI-powered remodeling cost estimate for custom homes, renovations & additions in Brandon, MS. Licensed & insured since 2005. Call (844) 351-4154."
        canonical="https://bradleybrowninc.com/estimate"
      />

      <div className="bg-[#1E2D3D] py-10 md:py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#C4922A]/20 border border-[#C4922A]/40 rounded-full px-3 py-1 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#C4922A]" />
            <span className="text-[#F5D78E] text-xs font-medium">Free · AI-Powered · No Obligation</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-white">Get Your Free Estimate</h1>
          <p className="text-slate-300 mt-2 text-sm md:text-base">
            Answer a few questions and our AI will generate a personalized cost estimate in seconds. Prefer to talk? Call <a href="tel:+18443514154" className="text-sky-400 font-semibold">(844) 351-4154</a>.
          </p>
        </div>
      </div>

      {/* AI Estimator Wizard */}
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {/* Cross-link to Renovation Planner */}
        <div className="bg-[#1E2D3D]/5 border border-[#1E2D3D]/10 rounded-xl p-4 mb-6 flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#C4922A]/15 flex items-center justify-center">
            <CalendarClock className="w-5 h-5 text-[#C4922A]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#1E2D3D]">Planning a renovation?</p>
            <p className="text-xs text-slate-500">Get a personalized timeline, disruption score & checklist before you commit.</p>
          </div>
          <Link
            to="/renovation-planner"
            className="flex-shrink-0 text-[#C4922A] text-sm font-semibold hover:underline whitespace-nowrap"
          >
            Try Planner →
          </Link>
        </div>
        <StepIndicator steps={STEPS} currentStep={step} />

        <div className="bg-white rounded-2xl shadow-md border border-[#E2D9CC] p-6 md:p-8">
          {step === 0 && (
            <ProjectTypeStep value={data.project_type} onChange={val => setData(d => ({ ...d, project_type: val }))} />
          )}
          {step === 1 && (
            <ProjectDetailsStep data={data} onChange={updated => setData(d => ({ ...d, ...updated }))} />
          )}
          {step === 2 && (
            <DesignInspirationStep data={data} onChange={updated => setData(d => ({ ...d, ...updated }))} />
          )}
          {step === 3 && (
            <ContactStep
              data={data}
              onChange={updated => setData(d => ({ ...d, ...updated }))}
              onCaptchaToken={setCaptchaToken}
              onCaptchaConfigured={setCaptchaRequired}
              captchaResetKey={captchaResetKey}
            />
          )}
          {step === RESULT_STEP && (
            <>
              <EstimateResult
                analysis={analysis}
                loading={loading}
                error={error}
                contactName={data.name}
                designConcept={designConcept}
                designLoading={designLoading}
                designError={designError}
                inspirationImages={data.inspiration_images}
                designRequested={data.generate_design_concept}
              />
              {error && (
                <p className="text-red-500 text-sm text-center mt-4">{error}</p>
              )}
            </>
          )}

          {step < RESULT_STEP && (
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
              <button
                onClick={() => setStep(s => s - 1)}
                disabled={step === 0}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E2D3D] disabled:opacity-0 disabled:pointer-events-none transition-colors font-medium"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <div className="flex items-center gap-2">
                {step === 2 && !data.generate_design_concept && (
                  <span className="text-xs text-slate-400 hidden sm:inline">Optional step</span>
                )}
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 bg-[#C4922A] hover:bg-[#A37820] text-white px-6 py-2.5 min-h-[44px] rounded-lg font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {step === 3 ? (
                    <><Sparkles className="w-4 h-4" /> Generate My Estimate</>
                  ) : step === 2 && !data.generate_design_concept ? (
                    <>Skip to Your Info <ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <>Next <ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-slate-400 text-xs mt-4">
          Your information is kept private and only used to prepare your estimate.
        </p>
      </div>

      {/* Divider */}
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-xs text-slate-400 font-medium">PREFER TO TALK? CALL OR SEND A MESSAGE</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>
      </div>

      {/* Fallback Contact Form */}
      <div className="max-w-xl mx-auto px-4 sm:px-6 pb-14">
        <a
          href="tel:+18443514154"
          onClick={() => {
            base44.analytics.track({ eventName: "phone_click", properties: { source: "estimate_page" } });
            if (typeof window.gtag === 'function') {
              window.gtag('event', 'conversion', { send_to: 'AW-17864041271/CKLvCOWk3_IbELfGnsZC', value: 30, currency: 'USD' });
            }
          }}
          className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-3.5 rounded-xl font-bold text-sm mb-6 transition-colors shadow-sm"
        >
          <Phone className="w-4 h-4" /> Call (844) 351-4154
        </a>
        <div className="bg-white rounded-2xl shadow-md border border-[#E2D9CC] p-6 md:p-8">
          <h2 className="text-xl font-bold text-[#1E2D3D] mb-1">Or send us a message</h2>
          <p className="text-slate-500 text-sm mb-6">Tell us about your project and we'll get back to you within 24 hours.</p>
          <LeadCaptureForm source="Estimate Page (Fallback Form)" onSuccess={() => navigate("/thank-you?from=submit")} />
        </div>
      </div>
    </div>
  );
}