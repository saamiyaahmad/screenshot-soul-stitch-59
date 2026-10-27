import { BookOpen, Cpu, UploadCloud } from "lucide-react";

const steps = [
  {
    icon: UploadCloud,
    title: "Upload a dermoscopic image",
    body: "Drag and drop a lesion photo into the analysis workspace. Your image is sent only to the project's own FastAPI backend — nothing is stored by the website.",
  },
  {
    icon: Cpu,
    title: "TriHybrid model inference",
    body: "The backend runs the trained TriHybrid model: ConvNeXtV2 for fine visual detail, a Swin Transformer for global context, and a structural feature branch, fused into one prediction.",
  },
  {
    icon: BookOpen,
    title: "Educational results",
    body: "You get the predicted class, the model score, a breakdown across all seven classes, a plain-language description, and suggested next steps — with the safety disclaimer always attached.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow text-primary">How it works</p>
          <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
            From image to insight in three steps
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Every analysis runs against the live backend — there are no canned results or fake
            predictions anywhere in this interface.
          </p>
        </div>

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="group relative rounded-3xl border border-border bg-card p-7 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="absolute right-6 top-6 font-display text-4xl text-teal-glow">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-teal-deep transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <step.icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold leading-snug text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
