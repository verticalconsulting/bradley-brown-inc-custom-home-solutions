import React from "react";
import { ExternalLink, PenLine } from "lucide-react";
import StarRating from "./StarRating";

export default function ReviewsHero({ rating, count, shown, loading, allReviewsUrl, writeReviewUrl }) {
  return (
    <section className="bg-foreground pt-16 md:pt-24 pb-14 md:pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid md:grid-cols-[1fr_auto] gap-10 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--ring))]">
              Google Business Profile reviews
            </p>
            <h1 className="text-3xl md:text-5xl font-bold text-white mt-3">
              What Brandon Homeowners Say
            </h1>
            <p className="text-slate-300 mt-4 max-w-xl leading-relaxed">
              Real reviews from Google for Bradley Brown Inc., the custom home builder and remodeler
              serving Brandon and Central Mississippi since 2005.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-7 text-center min-w-[240px]">
            <p className="text-5xl font-bold text-white leading-none">
              {count ? Number(rating).toFixed(1) : "—"}
            </p>
            <div className="flex justify-center mt-3">
              <StarRating value={count ? rating : 0} size="w-5 h-5" color="text-amber-400 fill-amber-400" emptyColor="text-white/25 fill-white/25" />
            </div>
            <p className="text-sm text-slate-300 mt-3">
              {count
                ? `${count} Google review${count === 1 ? "" : "s"}`
                : loading
                  ? "Loading reviews…"
                  : "No reviews returned"}
            </p>
            {shown > 0 && shown < count && (
              <p className="text-xs text-slate-400 mt-1">Showing the {shown} most recent</p>
            )}
            <div className="mt-5 space-y-2">
              <a
                href={allReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-white text-foreground px-4 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                Read all on Google <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={writeReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-white/30 text-white px-4 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-white/10 transition-colors"
              >
                <PenLine className="w-4 h-4" /> Leave a review
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}