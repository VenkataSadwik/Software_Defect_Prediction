import { createFileRoute } from "@tanstack/react-router";
import {
  Binary,
  Boxes,
  Brain,
  CheckCircle2,
  Database,
  Filter,
  GitBranch,
  LineChart,
  Network,
  Scale,
  Sliders,
  TreeDeciduous,
  Waypoints,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { FeatureCard } from "@/components/home/Cards";
import { Badge } from "@/components/ui/badge";
import {
  CONFIRMED_FEATURES,
  DECLARED_INPUT_FEATURE_COUNT,
  FEATURE_GROUPS,
  SELECTED_FEATURE_COUNT,
  TARGET_COLUMN,
} from "@/utils/features";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Project — DefectAI Defect Prediction Framework" },
      {
        name: "description",
        content:
          "Problem statement, NASA PROMISE PC1 dataset, preprocessing, feature selection, models, GridSearchCV tuning, ensemble learning and SHAP explainability.",
      },
      { property: "og:title", content: "About the DefectAI Research Framework" },
      {
        property: "og:description",
        content:
          "How the explainable, hyperparameter-optimized ensemble framework for software defect prediction is built.",
      },
    ],
  }),
  component: About,
});

const MODELS = [
  { icon: LineChart, title: "Logistic Regression", description: "A linear baseline that offers directly interpretable coefficients." },
  { icon: TreeDeciduous, title: "Decision Tree", description: "Rule-based splits over software metrics; easy to inspect, prone to overfitting." },
  { icon: Waypoints, title: "Support Vector Machine", description: "Maximum-margin classifier able to model non-linear metric boundaries." },
  { icon: Boxes, title: "Random Forest", description: "Bagged decision trees that reduce variance and expose feature importance." },
  { icon: Zap, title: "Gradient Boosting", description: "Sequentially fitted trees that focus on previously mis-classified modules." },
  { icon: Binary, title: "XGBoost", description: "Regularised gradient boosting with strong performance on tabular metrics." },
];

const METRICS = [
  ["Accuracy", "Overall share of modules classified correctly."],
  ["Precision", "Of the modules flagged defective, how many truly are."],
  ["Recall", "Of the truly defective modules, how many were caught."],
  ["F1-score", "Harmonic mean of precision and recall — the key metric under imbalance."],
  ["ROC-AUC", "Ranking quality of defect probabilities across all thresholds."],
];

const BENEFITS = [
  "Early identification of defect-prone modules, before they reach production.",
  "Better testing prioritisation — review effort goes where risk is highest.",
  "Improved model transparency through SHAP-based explanations.",
  "A clearer understanding of how each software metric contributes to risk.",
  "Practical support for software quality assurance and release decisions.",
];

function Section({
  id,
  letter,
  title,
  children,
}: {
  id: string;
  letter: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
          {letter}
        </span>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      </div>
      <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

function About() {
  return (
    <>
      <PageHeader
        eyebrow="Project details"
        title="An Explainable and Hyperparameter-Optimized Ensemble Learning Framework for Software Defect Prediction"
        subtitle="A research framework that combines feature selection, class balancing, tuned ensemble learning and SHAP explainability on the NASA PROMISE PC1 dataset."
      />

      <div className="mx-auto max-w-4xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        <Section id="overview" letter="A" title="Project Overview">
          <p>
            Software defects are faults in source code that cause a program to behave incorrectly.
            They are discovered at very different costs depending on when they surface: a defect
            found during review is inexpensive, while the same defect found after release consumes
            support, debugging and maintenance effort.
          </p>
          <p>
            Defect prediction uses static software metrics — size, control-flow complexity, Halstead
            measures, operator and operand counts — to estimate which modules are most likely to
            contain faults. That estimate lets teams direct limited review and testing capacity to
            the riskiest parts of a codebase before problems reach users.
          </p>
        </Section>

        <Section id="problem" letter="B" title="Problem Statement">
          <ul className="list-disc space-y-2 pl-5">
            <li>Software defects increase development and maintenance costs, and the cost grows the later they are found.</li>
            <li>
              Traditional approaches suffer from severe class imbalance (defective modules are rare),
              noisy measurements, and models left at default, under-optimized settings.
            </li>
            <li>
              Many machine learning models behave as black boxes: they output a label without telling
              engineers <em>why</em> a module was flagged, which limits trust and actionability.
            </li>
          </ul>
        </Section>

        <Section id="solution" letter="C" title="Proposed Solution">
          <p>
            This project addresses those gaps by combining several components into one pipeline:
            feature selection to remove redundant metrics, SMOTE to balance the training classes,
            multiple machine learning models, ensemble learning to combine their strengths,
            hyperparameter optimization to tune them properly, and explainable AI to make each
            prediction inspectable.
          </p>
        </Section>

        <Section id="dataset" letter="D" title="Dataset">
          <p>
            The framework is built on <strong className="text-foreground">NASA PROMISE PC1</strong>,
            a well-known public defect prediction dataset of static metrics collected from NASA
            flight software modules. It contains{" "}
            <strong className="text-foreground">{DECLARED_INPUT_FEATURE_COUNT} input software
            metrics</strong>{" "}
            and a target column <code className="font-mono text-xs">{TARGET_COLUMN}</code>{" "}
            indicating whether the module contained defects.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Database, label: "Dataset", value: "NASA PROMISE PC1" },
              { icon: Filter, label: "Input metrics", value: `${DECLARED_INPUT_FEATURE_COUNT} features` },
              { icon: GitBranch, label: "Target", value: TARGET_COLUMN },
            ].map((c) => (
              <div key={c.label} className="surface-card p-4">
                <c.icon className="size-4 text-primary" aria-hidden />
                <p className="mt-2 text-xs text-muted-foreground">{c.label}</p>
                <p className="text-sm font-semibold text-foreground">{c.value}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="metrics" letter="E" title="Software Metrics">
          <p>
            The table lists the input software metrics used by the prediction interface, grouped by
            metric family. <code className="font-mono text-xs">{TARGET_COLUMN}</code> is the{" "}
            <strong className="text-foreground">prediction target, not an input feature</strong> —
            it is never entered by the user and is not required in uploaded files.
          </p>
          <div className="surface-card overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="sr-only">PC1 input software metrics</caption>
              <thead>
                <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-5 py-3">#</th>
                  <th scope="col" className="px-5 py-3">Metric</th>
                  <th scope="col" className="px-5 py-3">Description</th>
                  <th scope="col" className="px-5 py-3">Group</th>
                </tr>
              </thead>
              <tbody>
                {CONFIRMED_FEATURES.map((f, i) => (
                  <tr key={f.name} className="border-b border-border last:border-b-0">
                    <td className="px-5 py-2.5 text-xs text-muted-foreground">{i + 1}</td>
                    <td className="px-5 py-2.5 font-mono text-sm text-foreground">{f.name}</td>
                    <td className="px-5 py-2.5 text-muted-foreground">{f.description}</td>
                    <td className="px-5 py-2.5 text-xs text-muted-foreground">
                      {FEATURE_GROUPS.find((g) => g.id === f.group)?.title}
                    </td>
                  </tr>
                ))}
                <tr className="bg-surface">
                  <td className="px-5 py-2.5 text-xs text-muted-foreground">—</td>
                  <td className="px-5 py-2.5 font-mono text-sm text-foreground">{TARGET_COLUMN}</td>
                  <td className="px-5 py-2.5 text-muted-foreground">
                    Whether the module contains defects
                  </td>
                  <td className="px-5 py-2.5">
                    <Badge variant="secondary">Target</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm text-foreground/85">
            The project defines {DECLARED_INPUT_FEATURE_COUNT} input metrics, while{" "}
            {CONFIRMED_FEATURES.length} metric names are confirmed here. The remaining names are
            deliberately not invented: the frontend reads the authoritative, correctly ordered
            feature list from the model service at{" "}
            <code className="font-mono text-xs">GET /api/model/features</code> and renders the
            prediction form from it, so inputs always match the trained pipeline exactly.
          </p>
        </Section>

        <Section id="preprocessing" letter="F" title="Preprocessing">
          <p>
            All preprocessing is part of the trained pipeline and runs on the server. Users never
            perform these steps manually:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong className="text-foreground">Data cleaning</strong> — invalid, duplicated and malformed records are removed.</li>
            <li><strong className="text-foreground">Train/test split</strong> — a held-out partition is reserved for evaluation.</li>
            <li><strong className="text-foreground">Feature selection</strong> — redundant metrics are dropped.</li>
            <li><strong className="text-foreground">Standardization / scaling</strong> — metrics are normalised to a common scale.</li>
            <li><strong className="text-foreground">SMOTE</strong> — the minority defective class is oversampled on the training split only.</li>
          </ul>
        </Section>

        <Section id="feature-selection" letter="G" title="Feature Selection">
          <p>
            Static software metrics are strongly correlated with one another — Halstead volume,
            effort and time, for example, are derived from the same counts. Feature selection
            reduces the{" "}
            <strong className="text-foreground">{DECLARED_INPUT_FEATURE_COUNT} original input
            features</strong>{" "}
            to <strong className="text-foreground">{SELECTED_FEATURE_COUNT} selected features</strong>{" "}
            before model training, cutting redundancy and noise while keeping predictive signal.
          </p>
          <p>
            The reduction happens inside the pipeline. The interface still collects all{" "}
            {DECLARED_INPUT_FEATURE_COUNT} original metrics, because the selector is applied
            server-side to whatever raw metrics you provide.
          </p>
        </Section>

        <Section id="models" letter="H" title="Machine Learning Models">
          <div className="grid gap-4 sm:grid-cols-2">
            {MODELS.map((m) => (
              <FeatureCard key={m.title} {...m} />
            ))}
          </div>
        </Section>

        <Section id="tuning" letter="I" title="Hyperparameter Optimization">
          <p>
            Each candidate model is tuned with{" "}
            <strong className="text-foreground">GridSearchCV</strong>: an exhaustive search over a
            defined grid of hyperparameter values, where every combination is scored using{" "}
            <strong className="text-foreground">k-fold cross-validation</strong> on the training
            data. Cross-validation averages performance across folds, so the selected configuration
            reflects genuine generalisation rather than a lucky split.
          </p>
          <div className="surface-card flex items-start gap-3 p-4">
            <Sliders className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-sm">
              Search space → cross-validated scoring → best estimator refit on the full training set.
            </p>
          </div>
        </Section>

        <Section id="ensemble" letter="J" title="Ensemble Learning">
          <p>
            Rather than relying on a single classifier, the framework combines tuned learners into
            an ensemble. Ensembles aggregate several models so that individual errors cancel out:
            bagging-style learners such as Random Forest average many decorrelated trees, while
            boosting-style learners such as Gradient Boosting and XGBoost fit successive models to
            the residual errors of the previous ones. Combining these tuned learners gives a final
            model that is more stable across data splits than any single classifier.
          </p>
          <div className="surface-card flex items-start gap-3 p-4">
            <Network className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-sm">
              Tuned base learners → ensemble combination → final selected model used for prediction.
            </p>
          </div>
        </Section>

        <Section id="xai" letter="K" title="Explainable AI">
          <p>
            <strong className="text-foreground">SHAP</strong> (SHapley Additive exPlanations) assigns
            each input metric a contribution value for a specific prediction, grounded in
            cooperative game theory. The contributions add up to the difference between the model's
            output for that module and its average output across the data.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong className="text-foreground">Positive contribution</strong> → pushes the prediction toward defect.</li>
            <li><strong className="text-foreground">Negative contribution</strong> → pushes the prediction toward non-defect.</li>
          </ul>
          <p>
            Aggregating SHAP values across many modules yields global feature importance, showing
            which software metrics drive defect risk overall.
          </p>
          <div className="surface-card flex items-start gap-3 p-4">
            <Brain className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-sm">
              Every SHAP value shown in this app is computed by the model service — none are
              generated in the browser.
            </p>
          </div>
        </Section>

        <Section id="evaluation" letter="L" title="Evaluation Metrics">
          <div className="surface-card overflow-hidden">
            <ul>
              {METRICS.map(([name, desc]) => (
                <li
                  key={name}
                  className="flex flex-col gap-1 border-b border-border px-5 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:gap-6"
                >
                  <span className="w-28 shrink-0 text-sm font-semibold text-foreground">{name}</span>
                  <span className="text-sm">{desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="benefits" letter="M" title="Project Benefits">
          <ul className="space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                <span className="text-sm">{b}</span>
              </li>
            ))}
          </ul>
          <div className="surface-card flex items-start gap-3 p-4">
            <Scale className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-sm">
              Balanced training plus explainability means flagged modules come with a rationale a
              reviewer can act on.
            </p>
          </div>
        </Section>
      </div>
    </>
  );
}
