import { Layers, GitMerge, ScanEye } from "lucide-react";

const branches = [
  {
    icon: Layers,
    tag: "Branch 1",
    title: "ConvNeXtV2",
    body: "A modern convolutional backbone that captures fine texture, border irregularity, and local color detail inside the lesion.",
  },
  {
    icon: ScanEye,
    tag: "Branch 2",
    title: "Swin Transformer",
    body: "Shifted-window attention that relates distant regions of the image — global structure, asymmetry, and surrounding skin context.",
  },
  {
    icon: GitMerge,
    tag: "Branch 3",
    title: "Structural features",
    body: "Hand-engineered lesion descriptors fed through a dedicated branch, giving the model explicit shape and layout signals.",
  },
];

export function AboutProject() {
  return (
    <section id="about" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow text-primary">About the project</p>
            <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
              The TriHybrid architecture
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              No single model sees a lesion perfectly. TriHybrid fuses three complementary branches
              into a shared representation, then a classification head produces scores across all
              seven HAM10000 lesion classes.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              The training pipeline, checkpoints, and evaluation live entirely on the backend. This
              website is only a window into the trained model — it never rebuilds or embeds the ML
              code itself.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-7 shadow-card sm:p-9">
            <ul className="grid gap-4 sm:grid-cols-3">
              {branches.map((branch) => (
                <li key={branch.title} className="rounded-2xl bg-secondary/60 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-teal-deep shadow-card">
                    <branch.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {branch.tag}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{branch.title}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{branch.body}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-primary/25 bg-secondary/50 px-5 py-4 text-center">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
              <p className="text-sm font-medium text-teal-deep">
                Feature fusion → shared head → 7-class prediction
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
