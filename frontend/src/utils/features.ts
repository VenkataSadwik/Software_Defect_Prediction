import type { FeatureDefinition, FeatureGroupId } from "@/types";

/**
 * ------------------------------------------------------------------
 * FEATURE CONTRACT
 * ------------------------------------------------------------------
 * The NASA PROMISE PC1 dataset is described in this project as having
 * 21 input software metrics + 1 target column (`defects`).
 *
 * The project brief supplied 19 confirmed metric names (listed below).
 * The remaining names are NOT invented here. Instead, the frontend
 * fetches the authoritative feature list from the backend
 * (`GET /api/model/features`) and renders the form from it, so the
 * input order and naming always match the trained pipeline exactly.
 *
 * Until the backend is connected, the 19 confirmed metrics below are
 * rendered and the UI states that the list is pending confirmation.
 * ------------------------------------------------------------------
 */
export const DECLARED_INPUT_FEATURE_COUNT = 21;
export const SELECTED_FEATURE_COUNT = 15;
export const TARGET_COLUMN = "defects";

export const FEATURE_GROUPS: {
  id: FeatureGroupId;
  title: string;
  description: string;
}[] = [
  {
    id: "mccabe",
    title: "McCabe Metrics",
    description: "Size and control-flow complexity of the module.",
  },
  {
    id: "halstead",
    title: "Halstead Metrics",
    description: "Program vocabulary, volume and effort measures.",
  },
  {
    id: "code",
    title: "Code / Comment Metrics",
    description: "Line-level composition of the source file.",
  },
  {
    id: "operators",
    title: "Operator / Operand Metrics",
    description: "Counts of distinct and total operators and operands.",
  },
];

export const CONFIRMED_FEATURES: FeatureDefinition[] = [
  { name: "LoC", label: "LoC", description: "McCabe's line count of code", group: "mccabe" },
  { name: "V(g)", label: "V(g)", description: "Cyclomatic complexity", group: "mccabe" },
  { name: "ev(g)", label: "ev(g)", description: "Essential complexity", group: "mccabe" },
  { name: "iv(g)", label: "iv(g)", description: "Design complexity", group: "mccabe" },
  { name: "N", label: "N", description: "Halstead total program length", group: "halstead" },
  { name: "V", label: "V", description: "Halstead volume", group: "halstead" },
  { name: "L", label: "L", description: "Halstead program level", group: "halstead" },
  { name: "D", label: "D", description: "Halstead difficulty", group: "halstead" },
  { name: "I", label: "I", description: "Halstead intelligence content", group: "halstead" },
  { name: "E", label: "E", description: "Halstead effort", group: "halstead" },
  { name: "T", label: "T", description: "Halstead time estimator", group: "halstead" },
  { name: "IOCode", label: "IOCode", description: "Count of lines of code", group: "code" },
  { name: "IOComment", label: "IOComment", description: "Count of comment lines", group: "code" },
  { name: "IOBlank", label: "IOBlank", description: "Count of blank lines", group: "code" },
  {
    name: "IOCodeAndComment",
    label: "IOCodeAndComment",
    description: "Lines containing both code and comments",
    group: "code",
  },
  { name: "uniqOp", label: "uniqOp", description: "Number of unique operators", group: "operators" },
  {
    name: "uniqOpnd",
    label: "uniqOpnd",
    description: "Number of unique operands",
    group: "operators",
  },
  { name: "totalOp", label: "totalOp", description: "Total operators", group: "operators" },
  { name: "totalOpnd", label: "totalOpnd", description: "Total operands", group: "operators" },
];

export const FEATURE_NAMES = CONFIRMED_FEATURES.map((f) => f.name);

/** Group an arbitrary (possibly backend-provided) feature list. */
export function groupFeatures(features: FeatureDefinition[]) {
  return FEATURE_GROUPS.map((group) => ({
    ...group,
    features: features.filter((f) => f.group === group.id),
  })).filter((g) => g.features.length > 0);
}

/** Build a FeatureDefinition for a feature name coming from the backend. */
export function toFeatureDefinition(name: string): FeatureDefinition {
  const known = CONFIRMED_FEATURES.find(
    (f) => f.name.toLowerCase() === name.toLowerCase(),
  );
  if (known) return known;
  return {
    name,
    label: name,
    description: "Software metric expected by the trained model pipeline.",
    group: "operators",
  };
}
