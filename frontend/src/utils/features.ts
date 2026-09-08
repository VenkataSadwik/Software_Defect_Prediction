import type { FeatureDefinition, FeatureGroupId, FeatureVector } from "@/types";

/**
 * ------------------------------------------------------------------
 * FEATURE CONTRACT
 * ------------------------------------------------------------------
 * The NASA PROMISE PC1 dataset contains 21 input software metrics.
 * Feature selection identifies exactly 15 selected features that are fed into
 * the StandardScaler and trained Stacking Ensemble model.
 *
 * Exact 15 features in required order:
 *  1. loc
 *  2. v(g)
 *  3. N
 *  4. V
 *  5. I
 *  6. E
 *  7. T
 *  8. lOCode
 *  9. lOComment
 * 10. locCodeAndComment
 * 11. lOBlank
 * 12. uniq_Opnd
 * 13. total_Op
 * 14. total_Opnd
 * 15. branchCount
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

export const FEATURE_RANGES: Record<string, { min: number; max: number }> = {
  loc: { min: 0, max: 602 },
  "v(g)": { min: 1, max: 136 },
  N: { min: 1, max: 2785 },
  V: { min: 0, max: 25942.69 },
  I: { min: 0, max: 598.33 },
  E: { min: 0, max: 4279633.01 },
  T: { min: 0, max: 237757.4 },
  lOCode: { min: 0, max: 600 },
  lOComment: { min: 0, max: 159 },
  locCodeAndComment: { min: 0, max: 48 },
  lOBlank: { min: 0, max: 225 },
  uniq_Opnd: { min: 0, max: 538 },
  total_Op: { min: 1, max: 1641 },
  total_Opnd: { min: 0, max: 1144 },
  branchCount: { min: 1, max: 236 },
};

/** Exact 15 features in authoritative pipeline order. */
export const CONFIRMED_FEATURES: FeatureDefinition[] = [
  {
    name: "loc",
    label: "loc",
    description: "McCabe's line count of code",
    group: "mccabe",
    minimum: 0,
    maximum: 602,
  },
  {
    name: "v(g)",
    label: "v(g)",
    description: "Cyclomatic complexity",
    group: "mccabe",
    minimum: 1,
    maximum: 136,
  },
  {
    name: "N",
    label: "N",
    description: "Halstead total program length",
    group: "halstead",
    minimum: 1,
    maximum: 2785,
  },
  {
    name: "V",
    label: "V",
    description: "Halstead volume",
    group: "halstead",
    minimum: 0,
    maximum: 25942.69,
  },
  {
    name: "I",
    label: "I",
    description: "Halstead intelligence content",
    group: "halstead",
    minimum: 0,
    maximum: 598.33,
  },
  {
    name: "E",
    label: "E",
    description: "Halstead effort",
    group: "halstead",
    minimum: 0,
    maximum: 4279633.01,
  },
  {
    name: "T",
    label: "T",
    description: "Halstead time estimator",
    group: "halstead",
    minimum: 0,
    maximum: 237757.4,
  },
  {
    name: "lOCode",
    label: "lOCode",
    description: "Count of lines of code",
    group: "code",
    minimum: 0,
    maximum: 600,
  },
  {
    name: "lOComment",
    label: "lOComment",
    description: "Count of comment lines",
    group: "code",
    minimum: 0,
    maximum: 159,
  },
  {
    name: "locCodeAndComment",
    label: "locCodeAndComment",
    description: "Lines containing both code and comments",
    group: "code",
    minimum: 0,
    maximum: 48,
  },
  {
    name: "lOBlank",
    label: "lOBlank",
    description: "Count of blank lines",
    group: "code",
    minimum: 0,
    maximum: 225,
  },
  {
    name: "uniq_Opnd",
    label: "uniq_Opnd",
    description: "Number of unique operands",
    group: "operators",
    minimum: 0,
    maximum: 538,
  },
  {
    name: "total_Op",
    label: "total_Op",
    description: "Total operators",
    group: "operators",
    minimum: 1,
    maximum: 1641,
  },
  {
    name: "total_Opnd",
    label: "total_Opnd",
    description: "Total operands",
    group: "operators",
    minimum: 0,
    maximum: 1144,
  },
  {
    name: "branchCount",
    label: "branchCount",
    description: "Number of branches in the module",
    group: "mccabe",
    minimum: 1,
    maximum: 236,
  },
];

export const FEATURE_NAMES = CONFIRMED_FEATURES.map((f) => f.name);

/** Valid sample metrics for user convenience (Load Example). */
export const SAMPLE_FEATURE_VECTOR: FeatureVector = {
  loc: 35,
  "v(g)": 6,
  N: 130,
  V: 720.5,
  I: 32.4,
  E: 14500,
  T: 805.5,
  lOCode: 28,
  lOComment: 4,
  locCodeAndComment: 2,
  lOBlank: 5,
  uniq_Opnd: 24,
  total_Op: 75,
  total_Opnd: 55,
  branchCount: 11,
};

/** Validate a single feature input value against required, numeric, and inclusive ranges. */
export function validateFeatureValue(featureName: string, rawValue: string): string | null {
  const trimmed = (rawValue ?? "").trim();
  if (trimmed === "") {
    return `${featureName} is required.`;
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return `${featureName} must be a valid number.`;
  }
  const range = FEATURE_RANGES[featureName];
  if (range) {
    if (num < range.min || num > range.max) {
      return `${featureName} must be between ${range.min} and ${range.max}.`;
    }
  }
  return null;
}

/** Group an arbitrary (possibly backend-provided) feature list. */
export function groupFeatures(features: FeatureDefinition[]) {
  return FEATURE_GROUPS.map((group) => ({
    ...group,
    features: features.filter((f) => f.group === group.id),
  })).filter((g) => g.features.length > 0);
}

/** Build a FeatureDefinition for a feature name coming from the backend. */
export function toFeatureDefinition(
  name: string,
  minimum?: number,
  maximum?: number,
): FeatureDefinition {
  const known = CONFIRMED_FEATURES.find((f) => f.name === name);
  if (known) {
    return {
      ...known,
      minimum: minimum ?? known.minimum,
      maximum: maximum ?? known.maximum,
    };
  }
  const range = FEATURE_RANGES[name] ?? { min: 0, max: 10000 };
  return {
    name,
    label: name,
    description: "Software metric expected by the trained model pipeline.",
    group: "operators",
    minimum: minimum ?? range.min,
    maximum: maximum ?? range.max,
  };
}

