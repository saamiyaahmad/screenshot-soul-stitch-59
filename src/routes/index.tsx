import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SupportedClasses } from "@/components/landing/supported-classes";
import { AboutProject } from "@/components/landing/about-project";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      {
        title: "DermaScan AI — Educational Skin Lesion Analysis",
      },
      {
        name: "description",
        content:
          "Explore a TriHybrid deep learning model (ConvNeXtV2 + Swin Transformer + structural features) that classifies skin lesion images into seven classes. Educational research prototype — not a diagnostic device.",
      },
      { property: "og:title", content: "DermaScan AI — Educational Skin Lesion Analysis" },
      {
        property: "og:description",
        content:
          "Classify dermoscopic images across seven lesion classes with a TriHybrid deep learning model. Educational research prototype.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function CtaBand() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:pb-24">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-4xl bg-navy px-6 py-14 text-center text-navy-foreground shadow-lift sm:px-12">
        <p className="eyebrow text-teal-glow">Ready when you are</p>
        <h2 className="mx-auto mt-3 max-w-xl font-display text-4xl leading-tight sm:text-5xl">
          Run your first lesion analysis
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-navy-foreground/70">
          Upload an image, watch the TriHybrid model work, and read the educational breakdown —
          no account, no stored images.
        </p>
        <Link
          to="/analyze"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-glow transition-all hover:bg-teal-glow hover:text-navy-deep"
        >
          Analyze an Image
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function Index() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <SupportedClasses />
        <AboutProject />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
