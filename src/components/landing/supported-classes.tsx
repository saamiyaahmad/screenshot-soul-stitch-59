import { LESION_CLASSES } from "@/lib/class-registry";

export function SupportedClasses() {
  return (
    <section id="classes" className="scroll-mt-24 bg-secondary/50 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">Supported classes</p>
            <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
              Seven lesion categories
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              The model was trained to distinguish these seven dermoscopic categories. Descriptions
              below are educational reference — every live analysis reports what the backend
              actually returns.
            </p>
          </div>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LESION_CLASSES.map((lesion) => (
            <li
              key={lesion.code}
              className="rounded-3xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-3xl text-teal-deep">{lesion.code}</span>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-teal-deep">
                  HAM10000
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">
                {lesion.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {lesion.summary}
              </p>
            </li>
          ))}

          <li className="flex flex-col justify-center rounded-3xl border border-dashed border-primary/40 bg-card/70 p-6">
            <p className="font-display text-3xl text-foreground">7 / 7</p>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Classes covered by the TriHybrid ensemble — one fused prediction head, no
              hand-picked rules.
            </p>
          </li>
        </ul>

        <p className="mt-8 rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground shadow-card">
          <span className="font-semibold text-foreground">A note on rarity:</span> some classes are
          far less common than others in real datasets. Class scores are not calibrated clinical
          probabilities and should be read as educational model output only.
        </p>
      </div>
    </section>
  );
}
