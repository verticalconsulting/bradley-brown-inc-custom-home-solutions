import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import LandingCTABar from "@/components/landing/LandingCTABar";

const canonical = "https://bradleybrowninc.com/outdoor-living-madison-ms";
const title = "Outdoor Living Spaces near Madison, MS | Bradley Brown Inc.";
const description = "Bradley Brown Inc. builds patios, decks, and outdoor kitchens in Brandon and Central Mississippi. Share a Madison-area address to confirm project fit.";
const projectImage = "https://imagedelivery.net/dXRounTcgmfhZwbsZCZLTw/bbd98a0f-473a-4754-b6fd-2724101d1500/medium";

const schema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://bradleybrowninc.com/" },
    { "@type": "ListItem", position: 2, name: "Outdoor Living", item: "https://bradleybrowninc.com/services/outdoor-living" },
    { "@type": "ListItem", position: 3, name: "Outdoor Living near Madison, MS", item: canonical },
  ],
};

export default function MadisonOutdoorLiving() {
  return (
    <div className="min-h-screen bg-[#FBFBF9] pt-16 text-[#1E2D3E] md:pt-20">
      <SEOHead title={title} description={description} canonical={canonical} structuredData={schema} />

      <header className="bg-[#1E2D3E] text-white">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 md:py-16">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-sky-200">
            <MapPin aria-hidden="true" className="h-4 w-4" /> Based in Brandon, Mississippi
          </p>
          <h1 className="text-3xl font-bold leading-tight md:text-5xl">Who builds outdoor living spaces in Madison, Mississippi?</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-200 md:text-xl">
            Bradley Brown Inc. builds patios, decks, and outdoor kitchens for homeowners in Brandon and Central Mississippi. The company is based in Brandon. Share a Madison-area property address so the team can confirm whether the location and project are a fit.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/estimate" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#003D82] px-7 py-4 font-bold text-white hover:bg-[#002857]">
              Request a free estimate <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <a href="tel:+18443514154" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-400 px-7 py-4 font-bold text-white hover:bg-slate-800">
              <Phone aria-hidden="true" className="h-5 w-5" /> (844) 351-4154
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-10 px-5 py-10 sm:px-8 md:py-14">
        <section aria-labelledby="madison-outdoor-scope">
          <h2 id="madison-outdoor-scope" className="text-2xl font-bold">Outdoor projects to discuss</h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            Bradley Brown Inc.'s outdoor living information describes covered patios, custom decks, and outdoor kitchens. The right features and scope depend on the home, property, and how you plan to use the space.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-slate-700">
            <li>Covered patios and porches</li>
            <li>Custom decks</li>
            <li>Outdoor kitchens</li>
          </ul>
          <Link className="mt-4 inline-flex min-h-11 items-center gap-1 font-semibold text-[#003D82] underline underline-offset-2" to="/services/outdoor-living">
            See the outdoor living service details <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>

        <section aria-labelledby="madison-outdoor-example" className="rounded-2xl border border-sky-100 bg-sky-50 p-6 md:p-8">
          <h2 id="madison-outdoor-example" className="text-2xl font-bold">A documented outdoor living example</h2>
          <figure className="mt-5 grid gap-5 sm:grid-cols-2 sm:items-center">
            <img src={projectImage} alt="Covered patio with an outdoor kitchen by Bradley Brown Inc." width="640" height="480" loading="lazy" decoding="async" className="w-full rounded-xl object-cover" />
            <figcaption className="leading-relaxed text-slate-700">
              Covered patio with outdoor kitchen, Pearl, Mississippi. This is a Pearl project, not a Madison project.
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="madison-outdoor-fit">
          <h2 id="madison-outdoor-fit" className="text-2xl font-bold">Check whether your Madison address is a fit</h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            Bradley Brown Inc. lists Brandon, Rankin County, and nearby Central Mississippi communities as its service area. Its public service-area information does not confirm coverage for every Madison address. An estimate request starts a conversation; it does not confirm service, price, or schedule.
          </p>
          <p className="mt-3 leading-relaxed text-slate-700">
            When you ask, share the property address or general location, whether you are considering a patio, deck, or outdoor kitchen, and the features that matter most to you.
          </p>
        </section>

        <section aria-labelledby="madison-outdoor-questions" className="space-y-5">
          <h2 id="madison-outdoor-questions" className="text-2xl font-bold">Outdoor living questions</h2>
          <div>
            <h3 className="font-semibold">Does Bradley Brown Inc. serve outdoor living projects in Madison?</h3>
            <p className="mt-1 leading-relaxed text-slate-700">Bradley Brown Inc. is based in Brandon and serves Brandon, Rankin County, and nearby Central Mississippi communities. Share the Madison property address to confirm whether the project is a fit.</p>
          </div>
          <div>
            <h3 className="font-semibold">What should I include in an outdoor living estimate request?</h3>
            <p className="mt-1 leading-relaxed text-slate-700">Include the property location, the type of space you are considering, and how you want to use it. Photos or plans can help explain your priorities.</p>
          </div>
        </section>
      </main>

      <LandingCTABar headline="Tell us where you want to build and how you want to use the space." />
    </div>
  );
}
