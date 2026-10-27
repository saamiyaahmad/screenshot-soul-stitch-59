import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

import heroImage from "@/assets/hero-dermascan.jpg";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="grain-band absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-28 lg:pt-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-card">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
            Educational research prototype · TriHybrid deep learning
          </span>

          <h1 className="mt-6 font-display text-5xl leading-[1.05] text-foreground sm:text-6xl lg:text-[4.25rem]">
            See what a TriHybrid network <em className="italic text-teal-deep">sees</em> in a skin
            lesion.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            DermaScan AI classifies dermoscopic images into seven lesion categories by combining a
            ConvNeXtV2 backbone, a Swin Transformer branch, and structural lesion features — a
            college machine-learning research project, opened up for you to explore.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-glow transition-all hover:bg-teal-deep hover:shadow-lift"
            >
              Analyze an Image
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-input bg-card px-6 py-3.5 text-base font-medium text-foreground transition-colors hover:bg-accent"
            >
              How it works
            </a>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-teal-deep" aria-hidden />
            Research demo — not a diagnostic tool. Scores are not clinical probabilities.
          </p>
        </div>

        <div className="relative animate-fade-up lg:animate-float">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
            <img
              src={heroImage}
              width={1440}
              height={1088}
              alt="Illustration of a dermoscopic skin scan combined with a neural network motif"
              className="h-auto w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-6 rounded-2xl border border-border bg-card px-4 py-3 shadow-lift">
            <p className="eyebrow text-muted-foreground">Classes</p>
            <p className="font-display text-2xl text-foreground">7 lesion types</p>
          </div>
          <div className="absolute -top-4 right-6 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-lift sm:block">
            <p className="eyebrow text-muted-foreground">Architecture</p>
            <p className="font-display text-2xl text-foreground">3 model branches</p>
          </div>
        </div>
      </div>
    </section>
  );
}
