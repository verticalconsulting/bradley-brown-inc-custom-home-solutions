const PROJECT_TYPE_RULES = [
  {
    label: "Bathroom remodeling",
    matches: (text) => /\bBrad and his team did an outstanding job on our two bathroom remodels\b/i.test(text)
      || /\bBrad has done several remodeling projects at our home\b.*\bWe especially love our bathroom remodel\b/i.test(text),
  },
  {
    label: "Kitchen remodeling",
    matches: (text) => /\bWe had a complete demolition of our kitchen\b[\s\S]{0,180}\bBrad and his team of professional craftsmen then did the total remodel project\b/i.test(text),
  },
  {
    label: "Custom home building",
    matches: (text) => /\bdecided to build our custom retirement home and immediately asked Brad to be our contractor\b/i.test(text),
  },
  {
    label: "Whole-home remodeling",
    matches: (text) => /\bWe used Bradley Brown Inc\. for our total home remodel\b/i.test(text),
  },
];

const REVIEW_LOCATIONS = [
  "Brandon", "Flowood", "Pearl", "Richland", "Madison", "Ridgeland",
  "Jackson", "Clinton", "Florence", "Pelahatchie", "Raymond", "Byram",
].map((city) => ({
  label: city,
  pattern: new RegExp(`\\b(?:our|the)\\s+(?:home|house|custom home|bathroom|kitchen|project)\\s+in\\s+${city}\\b|\\bour\\s+(?:${city})\\s+(?:home|house|project)\\b`, "i"),
}));

export function groupReviewsByDetails(reviews) {
  const groups = new Map();

  reviews.forEach((review, index) => {
    // Google returns review text with double spaces and line breaks, which would break phrase matching.
    const text = typeof review.text === "string" ? review.text.replace(/\s+/g, " ").trim() : "";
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
