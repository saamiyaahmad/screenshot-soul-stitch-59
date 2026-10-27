import { Link } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";

import { useBackendHealth } from "@/hooks/use-backend-health";

const statusStyles: Record<string, string> = {
  checking: "bg-muted text-muted-foreground",
  online: "bg-secondary text-teal-deep",
  degraded: "bg-accent text-accent-foreground",
  offline: "bg-accent text-accent-foreground",
};

const statusLabel: Record<string, string> = {
  checking: "Checking backend…",
  online: "Model backend online",
  degraded: "Backend reachable · model loading",
  offline: "Backend offline",
};

const statusDot: Record<string, string> = {
  checking: "bg-muted-foreground animate-pulse-soft",
  online: "bg-primary",
  degraded: "bg-teal-glow animate-pulse-soft",
  offline: "bg-destructive",
};

export function SiteHeader() {
  const health = useBackendHealth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-navy-foreground">
            <ScanLine className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg text-foreground">DermaScan AI</span>
            <span className="block text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Research prototype
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/" hash="how-it-works" className="transition-colors hover:text-foreground">
            How it works
          </Link>
          <Link to="/" hash="classes" className="transition-colors hover:text-foreground">
            Classes
          </Link>
          <Link to="/" hash="about" className="transition-colors hover:text-foreground">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <span
            title="Live check of the FastAPI analysis backend"
            className={`hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium sm:inline-flex ${statusStyles[health.status]}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot[health.status]}`} aria-hidden />
            {statusLabel[health.status]}
          </span>
          <Link
            to="/analyze"
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition-all hover:bg-teal-deep hover:shadow-lift"
          >
            Analyze an Image
          </Link>
        </div>
      </div>
    </header>
  );
}
