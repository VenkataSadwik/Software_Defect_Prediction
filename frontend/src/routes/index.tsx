import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Boxes,
  Braces,
  Database,
  Gauge,
  Layers,
  Lightbulb,
  Rocket,
  Scale,
  Sliders,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureCard, StatCard, WorkflowStep } from "@/components/home/Cards";
import { HeroVisual } from "@/components/home/HeroVisual";
import {
  DECLARED_INPUT_FEATURE_COUNT,
  SELECTED_FEATURE_COUNT,
} from "@/utils/features";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DefectAI — Predict Software Defects Before They Become Problems" },
      {
        name: "description",
        content:
          "Explainable, hyperparameter-optimized ensemble machine learning for software defect prediction on the NASA PROMISE PC1 dataset.",
      },
      { property: "og:title", content: "DefectAI — Explainable Software Defect Prediction" },
      {
        property: "og:description",
        content:
          "Predict defect-prone software modules from 21 static code metrics, with SHAP explanations for every prediction.",
      },
    ],
  }),
  component: Home,
});

const WORKFLOW = [
  ["NASA PC1 Dataset", "Static software metrics collected from NASA flight software modules."],
  ["Data Preprocessing", "Cleaning, type coercion and handling of invalid or missing records."],
  ["Train/Test Split", "A held-out test partition keeps evaluation honest and unbiased."],
  ["Feature Selection", `The ${DECLARED_INPUT_FEATURE_COUNT} input metrics are reduced to ${SELECTED_FEATURE_COUNT} selected features.`],
  ["Feature Scaling", "Standardization puts every selected metric on a comparable scale."],
  ["SMOTE", "Synthetic minority oversampling balances defective vs non-defective classes."],
  ["Machine Learning Models", "Six classifiers are trained and compared on the same split."],
  ["Hyperparameter Optimization", "GridSearchCV with cross-validation tunes each candidate model."],
  ["Ensemble / Final Model", "The ensemble combines tuned learners into the final predictor."],
  ["Prediction", "A defect label and probability are produced for each software module."],
  ["SHAP Explainability", "SHAP attributes the prediction back to individual software metrics."],
] as const;

const FEATURES = [
  { icon: Target, title: "Accurate Prediction", description: "Classify modules as defective or non-defective from static code metrics." },
  { icon: Layers, title: "Multiple ML Models", description: "Logistic Regression, Decision Tree, SVM, Random Forest, Gradient Boosting and XGBoost." },
  { icon: Sliders, title: "Hyperparameter Optimization", description: "GridSearchCV with cross-validation tunes each model systematically." },
  { icon: Scale, title: "Class Imbalance Handling", description: "SMOTE rebalances the minority defective class during training." },
  { icon: Lightbulb, title: "Explainable AI", description: "SHAP shows exactly which metrics pushed a prediction toward defect." },
  { icon: Upload, title: "Bulk Prediction", description: "Score an entire CSV or XLSX of modules in one batch run." },
  { icon: BarChart3, title: "Visual Analytics", description: "Feature importance, model comparison and probability distributions." },
  { icon: Rocket, title: "Deployment Ready", description: "A clean API layer wired for a Python FastAPI or Flask model service." },
];

function Home() {
  return (
    <>
      <section className="hero-bg border-b border-border">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-24 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
              Explainable ensemble learning · NASA PROMISE PC1
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
              Predict Software Defects Before They Become Problems
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              An explainable and hyperparameter-optimized machine learning framework for software
              defect prediction using the NASA PROMISE PC1 dataset.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/predict">Single Prediction</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/about">Explore Project</Link>
              </Button>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight">Project at a glance</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Key parameters of the framework, from raw dataset metrics through to the trained model.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard value="21" label="Input Features" hint="Original PC1 software metrics" icon={Braces} />
          <StatCard value="15" label="Selected Features" hint="Chosen by feature selection for training" icon={Gauge} />
          <StatCard value="6" label="Machine Learning Models" hint="Trained and compared" icon={Boxes} />
          <StatCard value="NASA PC1" label="Dataset" hint="PROMISE repository" icon={Database} />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <FeatureCard icon={Lightbulb} title="Explainable AI" description="using SHAP" />
          <FeatureCard icon={Sliders} title="Hyperparameter Optimization" description="using GridSearchCV" />
          <FeatureCard icon={Scale} title="Class Balancing" description="using SMOTE" />
        </div>

        <p className="mt-5 rounded-lg border border-border bg-surface p-4 text-sm text-muted-foreground">
          The dataset provides <strong className="text-foreground">21 original input features</strong>{" "}
          plus the target column <code className="font-mono text-xs">defects</code>. Feature
          selection reduces those inputs to{" "}
          <strong className="text-foreground">15 selected features</strong> used for model training —
          the 15 are a subset, not the dataset's own feature set.
        </p>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            The end-to-end pipeline, from raw dataset to an explained prediction. Every step runs
            inside the model service — you only supply the module metrics.
          </p>
          <ol className="mt-10 grid gap-x-12 lg:grid-cols-2">
            {WORKFLOW.map(([title, description], i) => (
              <WorkflowStep
                key={title}
                index={i + 1}
                title={title}
                description={description}
                isLast={i === WORKFLOW.length - 1 || i === 5}
              />
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold tracking-tight">What the framework offers</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Built for software quality assurance teams and for reproducible academic evaluation.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="surface-card hero-bg flex flex-col items-start gap-6 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight">
              Score a module, or an entire release
            </h2>
            <p className="mt-2 text-muted-foreground">
              Enter metrics for one module, or upload a CSV/XLSX to prioritise testing across your
              whole codebase — every prediction comes with a SHAP explanation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/predict">
                <Activity className="size-4" aria-hidden />
                Predict Now
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/bulk">Bulk Prediction</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
