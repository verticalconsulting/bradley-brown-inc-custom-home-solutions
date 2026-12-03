import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * Sticky estimate bar for blog posts. Appears once the reader has scrolled
 * past 300px so it never competes with the article's opening.
 */
export default function BlogEstimateBar({ city = "Central Mississippi" }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleEstimateClick = () => {
    base44.analytics.track({
      eventName: "lead_captured",
      properties: { source: "blog_estimate_bar", city },
    });
  };

  if (!visible || dismissed) return null;

  return (
    <div className="fixed left-0 right-0 z-40 bottom-[calc(56px+env(safe-area-inset-bottom))] md:bottom-0">
      <div className="bg-[#1E2D3D] text-white border-t border-white/10 shadow-2xl">
        <div className="max-w-3xl mx-auto px-3 py-2.5 sm:px-6 sm:py-3 flex items-center gap-2 sm:gap-3">
          <p className="flex-1 text-xs sm:text-sm md:text-base font-semibold leading-snug">
            Planning a project in {city}?{" "}
            <span className="font-normal text-slate-300">Get your free estimate in 2 minutes.</span>
          </p>
          <Link
            to="/estimate"
            onClick={handleEstimateClick}
            className="inline-flex items-center justify-center gap-1.5 bg-[#C4922A] hover:bg-[#A37820] text-white font-bold text-xs sm:text-sm px-3 sm:px-4 min-h-[44px] rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" /> Get My Free Estimate
          </Link>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss estimate offer"
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}