import { Link } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";

export const MEDICAL_DISCLAIMER =
  "DermaScan AI is an educational research prototype, not a diagnostic device. " +
  "Its outputs are model scores, not calibrated clinical probabilities, and must never be used " +
  "to conclude that a lesion is benign or cancer-free. Any lesion that is new, changing, unusual, " +
  "or concerning should be evaluated by a qualified healthcare professional.";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-navy-foreground">
                <ScanLine className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-display text-lg text-foreground">DermaScan AI</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A college machine-learning research project exploring TriHybrid deep learning for
              skin lesion classification.
            </p>
          </div>

          <nav className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <span className="eyebrow text-foreground/70">Explore</span>
            <Link to="/" hash="how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </Link>
            <Link to="/" hash="classes" className="transition-colors hover:text-foreground">
              Supported classes
            </Link>
            <Link to="/" hash="about" className="transition-colors hover:text-foreground">
              About the project
            </Link>
            <Link to="/analyze" className="transition-colors hover:text-foreground">
              Analyze an image
            </Link>
          </nav>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-secondary/60 p-5">
          <p className="eyebrow text-teal-deep">Medical disclaimer</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{MEDICAL_DISCLAIMER}</p>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} DermaScan AI · Built for educational research only.
        </p>
      </div>
    </footer>
  );
}
