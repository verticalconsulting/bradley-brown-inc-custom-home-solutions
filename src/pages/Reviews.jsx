import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import StickyCallButton from "@/components/StickyCallButton";
import ReviewsHero from "@/components/reviews/ReviewsHero";
import GoogleReviewCard from "@/components/reviews/GoogleReviewCard";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";

const SITE = "https://bradleybrowninc.com";
const FALLBACK_PLACE_ID = "ChIJN-csyJmBgogRfI2lAxfsbrU";

const PROJECT_TYPE_RULES = [
  {
    label: "Bathroom remodeling",
    matches: (text) => /\bBrad(?:ley)?(?: Brown)?(?: Inc\.?)?(?: and his team)?\s+(?:has\s+)?(?:done|did|completed|performed)\b[\s\S]{0,300}\bbathrooms?\s+remodel/i.test(text),
  },
  {
    label: "Kitchen remodeling",
    matches: (text) => /\bour kitchen\b[\s\S]{0,240}\bBrad(?:ley)?(?: Brown)?(?: Inc\.?)?(?: and his team)?\b[\s\S]{0,140}\b(?:did|completed|performed)\b[\s\S]{0,100}\bremodel/i.test(text),
  },
  {
    label: "Custom home building",
    matches: (text) => /\bdecided to build our custom (?:retirement )?home and immediately asked Brad to be our contractor\b/i.test(text),
  },
  {
    label: "Whole-home remodeling",
    matches: (text) => /\bwe used Bradley Brown Inc\. for our total home remodel\b/i.test(text),
  },
];

const REVIEW_LOCATIONS = [
  "Brandon", "Flowood", "Pearl", "Richland", "Madison", "Ridgeland",
  "Jackson", "Clinton", "Florence", "Pelahatchie", "Raymond", "Byram",
].map((city) => ({
  label: `${city}, MS`,
  pattern: new RegExp(`\\b(?:built|build|remodel(?:ed|ing)?|renovat(?:e|ed|ing|ion)|addition|project|construction)\\b[^.!?]{0,100}\\bin\\s+${city}\\b|\\b(?:our|the)\\s+(?:home|house|project)\\s+in\\s+${city}\\b`, "i"),
}));

function groupReviewsByDetails(reviews) {
  const groups = new Map();

  reviews.forEach((review, index) => {
    const text = typeof review.text === "string" ? review.text : "";
    const projectType = PROJECT_TYPE_RULES.find((rule) => rule.matches(text))?.label
      || "Project type not stated in review";
    const location = REVIEW_LOCATIONS.find((entry) => entry.pattern.test(text))?.label || null;
    const key = `${projectType}|${location || "not-stated"}`;

    if (!groups.has(key)) {
      groups.set(key, { key, projectType, location, reviews: [] });
    }
    groups.get(key).reviews.push({ review, index });
  });

  return Array.from(groups.values());
}

const buildSchema = (reviews, rating, count) => {
  const graph = [
    {
      "@type": "GeneralContractor",
      "@id": `${SITE}/#organization`,
      name: "Bradley Brown Inc.",
      url: `${SITE}/`,
      telephone: "+1-844-351-4154",
      ...(count > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: Number(rating).toFixed(1),
          ratingCount: count,
          reviewCount: count,
          bestRating: "5",
          worstRating: "1",
        },
      }),
      review: reviews.map((r) => ({
        "@type": "Review",
        author: { "@type": "Person", name: r.author_name },
        reviewBody: r.text,
        reviewRating: {
          "@type": "Rating",
          ratingValue: String(r.rating),
          bestRating: "5",
          worstRating: "1",
        },
        ...(r.time && { datePublished: new Date(r.time * 1000).toISOString().slice(0, 10) }),
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Reviews", item: `${SITE}/reviews` },
      ],
    },
  ];
  return { "@context": "https://schema.org", "@graph": graph };
};

export default function Reviews() {
  const { reviews, rating, count, placeId, loading } = useGoogleReviews();
  const id = placeId || FALLBACK_PLACE_ID;
  const profileUrl = `https://search.google.com/local/reviews?placeid=${id}`;

  const schema = useMemo(() => buildSchema(reviews, rating, count), [reviews, rating, count]);
  const reviewGroups = useMemo(() => groupReviewsByDetails(reviews), [reviews]);
  const hasReviewLocations = reviewGroups.some((group) => group.location);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Google Reviews | Bradley Brown Inc., Brandon MS"
        description="Read real Google reviews for Bradley Brown Inc., custom home builder and remodeler in Brandon, MS. Rated 5.0 from Google Business Profile reviews."
        canonical={`${SITE}/reviews`}
        schema={schema}
      />
      <StickyCallButton />

      <ReviewsHero
        rating={rating}
        count={count}
        shown={reviews.length}
        loading={loading}
        allReviewsUrl={profileUrl}
        writeReviewUrl={`https://search.google.com/local/writereview?placeid=${id}`}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
                <div className="h-4 w-24 bg-slate-100 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded mt-5" />
                <div className="h-3 w-5/6 bg-slate-100 rounded mt-2" />
                <div className="h-3 w-2/3 bg-slate-100 rounded mt-2" />
                <div className="flex items-center gap-3 mt-6">
                  <div className="w-10 h-10 rounded-full bg-slate-100" />
                  <div className="h-3 w-24 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && reviews.length > 0 && (
          <>
            <div className="space-y-8">
              <p className="max-w-3xl mx-auto text-center text-sm leading-relaxed text-slate-600">
                Browse feedback by the work reviewers describe. Project and location labels are based only on details stated in each review.
                {!hasReviewLocations && " None of the reviews shown names a project location."}
              </p>

              {reviewGroups.map((group, groupIndex) => (
                <section
                  key={group.key}
                  aria-labelledby={`review-group-${groupIndex}`}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <h2 id={`review-group-${groupIndex}`} className="text-xl md:text-2xl font-bold text-foreground">
                      {group.projectType}
                    </h2>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                      {group.location || "Location not stated in review"}
                    </span>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.reviews.map(({ review, index }) => (
                      <GoogleReviewCard
                        key={`${review.author_name}-${index}`}
                        review={review}
                        profileUrl={profileUrl}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <p className="text-center text-sm text-slate-500">
              {reviews.length < count ? (
                <>
                  Showing the {reviews.length} most recent of {count} Google reviews.{" "}
                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary font-semibold hover:underline"
                  >
                    Read all {count} on Google
                  </a>
                </>
              ) : (
                <>
                  Reviews from our{" "}
                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary font-semibold hover:underline"
                  >
                    Google Business Profile
                  </a>
                  .
                </>
              )}
            </p>
          </>
        )}

        {!loading && reviews.length === 0 && (
          <section className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
            <h2 className="text-xl font-bold text-foreground">Reviews are temporarily unavailable</h2>
            <p className="text-slate-600 mt-2 max-w-xl mx-auto">
              Google did not return our reviews just now. You can read them directly on our Google
              Business Profile.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-white px-5 py-3 min-h-[44px] rounded-lg font-semibold mt-5"
            >
              Read reviews on Google <ChevronRight className="w-4 h-4" />
            </a>
          </section>
        )}

        <section className="bg-sky-50 border border-sky-100 rounded-2xl p-6 md:p-8">
          <h2 className="text-2xl font-bold text-foreground">Compare Feedback with Completed Work</h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            Reviews are most useful when considered alongside project examples, service scope, and a
            clear conversation about your own property and priorities.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link to="/portfolio" className="inline-flex items-center gap-2 bg-primary text-white px-5 py-3 min-h-[44px] rounded-full font-semibold">
              View Portfolio <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to="/services/custom-home-building" className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-700 px-5 py-3 min-h-[44px] rounded-full font-semibold">
              Custom Home Building <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to="/estimate" className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-700 px-5 py-3 min-h-[44px] rounded-full font-semibold">
              Request an Estimate <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}