import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";

export default function ServiceArea() {
  useEffect(() => {
    // Suppress the shell's duplicate description and canonical, as on Home.
    // Restore shell defaults when navigating to another route.
    const selector = 'meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"]';
    const fallbacks = [...document.head.querySelectorAll(selector)]
      .filter((node) => !node.hasAttribute('data-rh'));
    fallbacks.forEach((node) => node.remove());
    return () => fallbacks.forEach((node) => document.head.appendChild(node));
  }, []);

  return (
    <article className="bg-[#FBFBF9] pt-16 text-[#1E2D3E] md:pt-20">
      <SEOHead
        title="Service Area: Brandon & Rankin County | Bradley Brown Inc."
        description="Bradley Brown Inc. serves Brandon, Rankin County, and nearby Central Mississippi. Check our service area for custom homes, remodeling, and more."
        canonical="https://bradleybrowninc.com/service-area"
      />
      <header className="bg-[#1E2D3E] text-white">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 md:py-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-sky-200">Service area</p>
          <h1 className="text-3xl font-bold leading-tight md:text-5xl">Where Bradley Brown Inc. works</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed md:text-xl">
            Bradley Brown Inc. serves homeowners in Brandon, Rankin County, and nearby Central Mississippi communities.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-4xl space-y-9 px-5 py-10 sm:px-8 md:py-14">
        <section aria-labelledby="service-area-projects">
          <h2 id="service-area-projects" className="text-2xl font-bold">Projects we take on</h2>
          <p className="mt-2 max-w-2xl leading-relaxed">
            We build custom homes and barndominiums. We also remodel kitchens and bathrooms, build room additions and outdoor living spaces, and handle urgent home repairs.
          </p>
        </section>
        <section aria-labelledby="service-area-location">
          <h2 id="service-area-location" className="text-2xl font-bold">Check your project location</h2>
          <p className="mt-2 max-w-2xl leading-relaxed">
To ask about coverage for your address, include your property location and a short description of what you want to build or change.
          </p>
          <Link
            to="/estimate"
            className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-[#003D82] px-5 py-3 font-bold text-white hover:bg-[#002857] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003D82]"
          >
            Request a free estimate
          </Link>
        </section>
      </div>
    </article>
  );
}
