import { AlertTriangle, ListChecks, RefreshCcw, ScanSearch } from "lucide-react";

import { classInfo } from "@/lib/class-registry";
import type { PredictionResult } from "@/lib/dermascan-api";

export type AnalysisStatus = "idle" | "pending" | "error" | "success";

interface ResultsPanelProps {
  status: AnalysisStatus;
  result?: PredictionResult | undefined;
  error?: string | undefined;
  onRetry: () => void;
}

function percent(score: number): string {
  if (!Number.isFinite(score)) return "—";
  const pct = score <= 1 ? score * 100 : score;
  return `${pct.toFixed(1)}%`;
}

function ScoreBar({ code, score, max }: { code: string; score: number; max: number }) {
  const info = classInfo(code);
  const widthPct = max > 0 ? Math.max((score / max) * 100, 2) : 0;
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">
          {code}
          {info ? <span className="text-muted-foreground"> · {info.name}</span> : null}
        </span>
        <span className="font-display text-base text-teal-deep">{percent(score)}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary/85"
          style={{ width: `${widthPct}%` }}
          role="presentation"
        />
      </div>
    </li>
  );
}

export function ResultsPanel({ status, result, error, onRetry }: ResultsPanelProps) {
  if (status === "pending") {
    return (
      <section className="rounded-3xl border border-border bg-card p-8 shadow-card">
        <div className="flex flex-col items-center py-10 text-center">
          <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-secondary border-t-primary" aria-hidden />
          <h2 className="mt-6 font-display text-2xl text-foreground">Running TriHybrid inference…</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            The image is being processed by all three model branches. On CPU hardware this can take
            a little while — hang tight.
          </p>
        </div>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-3xl border border-destructive/30 bg-card p-8 shadow-card">
        <div className="flex flex-col items-start py-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-2xl text-foreground">Analysis didn't complete</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (status === "success" && result) {
    const info = classInfo(result.predictedClass);
    const sorted = [...result.classScores].sort((a, b) => b.score - a.score);
    const maxScore = sorted[0]?.score ?? 0;

    return (
      <section className="space-y-6">
        <div className="rounded-3xl border border-border bg-navy p-8 text-navy-foreground shadow-lift">
          <p className="eyebrow text-teal-glow">Predicted class</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-5xl leading-none">{result.predictedClass}</p>
              <p className="mt-2 text-sm text-navy-foreground/75">
                {result.className || info?.name}
              </p>
            </div>
            <div className="text-right">
              <p className="eyebrow text-navy-foreground/60">Model score</p>
              <p className="font-display text-4xl leading-none text-teal-glow">
                {percent(result.modelScore)}
              </p>
            </div>
          </div>
        </div>

        {sorted.length > 0 ? (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-card">
            <h3 className="text-base font-semibold text-foreground">Class score breakdown</h3>
            <ul className="mt-5 space-y-4">
              {sorted.map((entry) => (
                <ScoreBar key={entry.code} code={entry.code} score={entry.score} max={maxScore} />
              ))}
            </ul>
            {result.scoreNote ? (
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{result.scoreNote}</p>
            ) : null}
          </div>
        ) : null}

        {result.heatmapDataUrl ? (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-card">
            <h3 className="text-base font-semibold text-foreground">Attention heatmap</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Where the model looked when making its decision.
            </p>
            <img
              src={result.heatmapDataUrl}
              alt="Model attention heatmap overlaid on the analyzed lesion"
              className="mt-4 w-full rounded-2xl border border-border bg-secondary/40"
              loading="lazy"
            />
          </div>
        ) : result.heatmapError ? (
          <p className="rounded-2xl border border-border bg-card px-5 py-3 text-xs text-muted-foreground shadow-card">
            Heatmap unavailable: {result.heatmapError}
          </p>
        ) : null}

        {result.description ? (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-card">
            <h3 className="text-base font-semibold text-foreground">
              About {result.predictedClass}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{result.description}</p>
          </div>
        ) : null}

        {result.nextSteps.length > 0 ? (
          <div className="rounded-3xl border border-primary/25 bg-secondary/50 p-7 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <ListChecks className="h-5 w-5 text-teal-deep" aria-hidden />
              Suggested next steps
            </h3>
            <ul className="mt-4 space-y-2.5">
              {result.nextSteps.map((step, index) => (
                <li key={index} className="flex gap-2.5 text-sm leading-relaxed text-foreground/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  {step}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded-2xl border border-border bg-accent/50 p-5">
          <p className="eyebrow text-teal-deep">Important</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">
            {result.disclaimer ||
              "This result is educational model output, not a diagnosis. Never use it to conclude that a lesion is benign or cancer-free — consult a qualified healthcare professional about any concerning lesion."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-dashed border-input bg-card/60 p-8 shadow-card">
      <div className="flex flex-col items-center py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-teal-deep">
          <ScanSearch className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="mt-5 font-display text-2xl text-foreground">No analysis yet</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Upload a dermoscopic image and run the model to see the predicted class, score
          breakdown, and educational guidance here.
        </p>
      </div>
    </section>
  );
}
