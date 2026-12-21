import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import LandingCTABar from "@/components/landing/LandingCTABar";
import StickyCallButton from "@/components/StickyCallButton";
import { base44 } from "@/api/base44Client";
import { brandonCustomHomes } from "@/content/brandonCustomHomes";

const canonical = "https://bradleybrowninc.com/custom-home-builder-madison-ms";
const title = "Custom Home Builder near Madison, MS | Bradley Brown Inc.";
const description = "Planning a custom home near Madison, MS? Bradley Brown Inc. is based in Brandon. Share your lot location and plans to check whether the address and project are a fit.";
const project = brandonCustomHomes.projects[0];

const schema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://bradleybrowninc.com/" },
    { "@type": "ListItem", position: 2, name: "Custom Home Building", item: "https://bradleybrowninc.com/services/custom-home-building" },
    { "@type": "ListItem", position: 3, name: "Planning a Custom Home near Madison, MS", item: canonical },
  ],
};

export default function MadisonCustomHomeBuilder() {
  useEffect(() => {
    // Remove only conflicting host fallback tags on this route. Helmet owns
    // data-rh nodes. Restore fallbacks when leaving; do not change other pages.
    const selector = [
      'title', 'meta[name="description"]', 'meta[name="robots"]',
      'meta[property^="og:"]', 'meta[name^="twitter:"]',
      'link[rel="canonical"]'
    ].join(',');
    const fallbacks = [...document.head.querySelectorAll(selector)]
      .filter((node) => !node.hasAttribute('data-rh'));
    fallbacks.forEach((node) => node.remove());
    return () => fallbacks.forEach((node) => document.head.appendChild(node));
  }, []);

  const handleCall = () => base44.analytics.track({
    eventName: "phone_click",
    properties: { source: "madison_custom_home_page" },
  });

  return (
    <div className="min-h-screen bg-background pt-16 md:pt-20">
      <SEOHead title={title} description={description} canonical={canonical} structuredData={schema} />
      <StickyCallButton />

      <section className="bg-foreground py-16 md:py-24" aria-labelledby="madison-home-title">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 text-sky-300 text-sm font-semibold mb-4">
            <MapPin aria-hidden="true" className="w-4 h-4" /> Based in Brandon, Mississippi
          </div>
          <h1 id="madison-home-title" className="text-3xl md:text-5xl font-bold text-white">Planning a Custom Home near Madison, MS?</h1>
          <p className="text-slate-300 mt-5 max-w-2xl mx-auto text-lg leading-relaxed">
            Bradley Brown Inc. is a custom home builder based in Brandon, Mississippi, serving Brandon, Rankin County, and nearby Central Mississippi communities. If you’re planning a new home near Madison, share your property location and what you want to build so we can confirm whether the address and project are a fit.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/estimate" className="inline-flex items-center justify-center gap-2 bg-primary text-white px-7 py-4 rounded-full font-bold hover:opacity-90">
              Request a Free Estimate <ChevronRight aria-hidden="true" className="w-5 h-5" />
            </Link>
            <a href="tel:+18443514154" onClick={handleCall} className="inline-flex items-center justify-center gap-2 border border-slate-500 text-white px-7 py-4 rounded-full font-bold hover:bg-slate-800">
              <Phone aria-hidden="true" className="w-5 h-5" /> (844) 351-4154
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <section aria-labelledby="madison-brandon-build" className="bg-sky-50 border border-sky-100 rounded-2xl p-6 md:p-8">
          <h2 id="madison-brandon-build" className="text-2xl font-bold text-foreground">See a custom home we built in Brandon</h2>
          <article className="mt-5 grid gap-6 sm:grid-cols-2">
            <img src={project.image} alt={project.alt} width="640" height="480" loading="lazy" decoding="async" className="w-full rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-foreground">{project.title}</h3>
              <p className="mt-1 font-medium text-slate-700">{project.location} · {project.squareFeet.toLocaleString("en-US")} sq ft · {project.year}</p>
              <p className="mt-3 text-slate-700 leading-relaxed">The kitchen opens into the main living room, and the laundry room connects to the primary suite. Both are useful details to look at when you’re deciding how rooms should connect in your own home.</p>
              <Link className="mt-4 inline-block font-semibold text-sky-800 underline" to="/custom-home-builder-brandon-ms#brandon-homes-projects-title">See the Brandon custom-home project details</Link>
            </div>
          </article>
        </section>

        <section aria-labelledby="madison-project-details">
          <h2 id="madison-project-details" className="text-2xl font-bold text-foreground">What to share when you ask about your lot</h2>
          <p className="mt-3 text-slate-700 leading-relaxed">On the estimate page, use the message form and select <strong>Custom Home</strong>. Start with:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-slate-700">
            <li>Your property address or general location, and whether you already own the lot.</li>
            <li>Any plans you have, plus the rooms, layout, or finishes that matter most to you.</li>
            <li>Any lot questions you want to discuss before settling on a design.</li>
          </ul>
          <p className="mt-3 text-slate-700 leading-relaxed">An estimate request starts the conversation. It does not confirm service for an address, a construction price, or a start date.</p>
        </section>

        <section aria-labelledby="madison-home-questions" className="space-y-4">
          <h2 id="madison-home-questions" className="text-2xl font-bold text-foreground">Questions before you get started</h2>
          <div>
            <h3 className="font-semibold text-foreground">Is Bradley Brown Inc. based in Madison?</h3>
            <p className="mt-1 text-slate-700">No. Bradley Brown Inc. is based in Brandon, Mississippi. If your lot is near Madison, send the property location to check whether we can take on the build.</p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground">What kind of work does the custom-home service cover?</h3>
            <p className="mt-1 text-slate-700">Bradley Brown Inc. offers new-home planning and construction, with layouts and finishes shaped around your household’s needs. The exact scope depends on the property and the plans you discuss with the builder.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link className="font-semibold text-sky-800 underline" to="/services/custom-home-building">Explore custom home building</Link>
            <Link className="font-semibold text-sky-800 underline" to="/service-area">See the service area</Link>
          </div>
        </section>
      </div>

      <LandingCTABar headline="Tell us where and what you want to build." />
    </div>
  );
}
