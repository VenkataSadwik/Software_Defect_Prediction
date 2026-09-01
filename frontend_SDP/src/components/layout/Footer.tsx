import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { NAV_LINKS } from "./Navbar";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold tracking-tight">DefectAI</span>
              <span className="block text-[11px] text-muted-foreground">
                Explainable Software Defect Prediction
              </span>
            </span>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            An explainable and hyperparameter-optimized ensemble learning framework for software
            defect prediction, built on the NASA PROMISE PC1 dataset.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">Project</h2>
          <p className="mt-4 text-sm text-muted-foreground">
            Built for intelligent software quality assurance.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Dataset: NASA PROMISE PC1 · 21 input software metrics · target column{" "}
            <code className="font-mono text-xs">defects</code>.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          DefectAI — research prototype interface. Predictions are produced by the connected Python
          ML service.
        </div>
      </div>
    </footer>
  );
}
