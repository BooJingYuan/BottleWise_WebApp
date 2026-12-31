import {
  BUDGET_LABELS,
  DESIGN_LABELS,
  PRIORITY_LABELS,
  USAGE_LABELS,
} from '../../data/questionnaire';
import type {
  BudgetBand,
  DesignPreference,
  Priority,
  Product,
  Usage,
} from '../../types/product';
import type {
  MatchRating,
  PriorityMatch,
  RecommendationOutcome,
  RecommendationReason,
  ScoreComponent,
  ScoreStatus,
  ScoredProduct,
  ScoringWeights,
  UsageMatch,
} from '../../types/recommendation';
import type { QuestionnaireAnswers } from '../../types/questionnaire';

/**
 * Transparent rule-based scoring weights. They must sum to 1.
 *  - Budget compatibility: 30%
 *  - Usage suitability:   25%
 *  - Priority matching:   35%
 *  - Design preference:   10%
 */
export const SCORING_WEIGHTS: ScoringWeights = {
  budget: 0.3,
  usage: 0.25,
  priority: 0.35,
  design: 0.1,
};

export const BUDGET_RANGES: Record<BudgetBand, { min: number; max: number }> = {
  'under-20': { min: 0, max: 20 },
  '20-30': { min: 20, max: 30 },
  '30-50': { min: 30, max: 50 },
  'above-50': { min: 50, max: 100 },
};

const MATCHED_SCORE_THRESHOLD = 7;
const STRONG_SCORE_THRESHOLD = 8;
const MODERATE_SCORE_THRESHOLD = 6;

export function hasCompleteAnswers(answers: QuestionnaireAnswers): boolean {
  return (
    answers.budget !== null &&
    answers.design !== null &&
    answers.usage.length > 0 &&
    answers.priorities.length > 0
  );
}

/** Inclusive range helper used by the Explore filters. */
export function isPriceInBudgetBand(price: number, band: BudgetBand): boolean {
  switch (band) {
    case 'under-20':
      return price < 20;
    case '20-30':
      return price >= 20 && price <= 30;
    case '30-50':
      return price >= 30 && price <= 50;
    case 'above-50':
      return price > 50;
  }
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  // The tiny tolerance absorbs binary floating-point drift (for example
  // 0.95 * 0.35 * 100 = 33.24999999999999) so half-up rounding stays predictable.
  return Math.round((value + 1e-9) * factor) / factor;
}

function roundScore(value: number): number {
  return roundTo(value, 1);
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toMatchRating(score: number | null): MatchRating {
  if (score === null) return 'missing';
  if (score >= STRONG_SCORE_THRESHOLD) return 'strong';
  if (score >= MODERATE_SCORE_THRESHOLD) return 'moderate';
  return 'weak';
}

function rawToStatus(raw: number, allMissing = false): ScoreStatus {
  if (allMissing) return 'missing';
  if (raw >= 0.75) return 'match';
  if (raw >= 0.5) return 'partial';
  return 'mismatch';
}

interface BudgetEvaluation {
  raw: number;
  status: ScoreStatus;
  summary: string;
  details: string[];
  caveat?: string;
}

function evaluateBudget(budget: BudgetBand, product: Product): BudgetEvaluation {
  const range = BUDGET_RANGES[budget];
  const label = BUDGET_LABELS[budget];
  const price = product.priceValue;
  const details = [
    `Selected budget: ${label}.`,
    `Illustrative price: ${product.priceLabel} (RM${price}).`,
  ];

  if (isPriceInBudgetBand(price, budget)) {
    return {
      raw: 1,
      status: 'match',
      summary: `${product.priceLabel} fits your ${label} budget (illustrative price).`,
      details,
    };
  }

  if (price < range.min) {
    const caveat =
      budget === 'above-50'
        ? 'No starter bottle is priced above RM50 in the illustrative catalogue, so budget fit is capped at partial.'
        : undefined;
    return {
      raw: 0.75,
      status: 'partial',
      summary: `${product.priceLabel} costs less than your ${label} range (illustrative price).`,
      details: [...details, 'The bottle is cheaper than the selected band, so it receives partial rather than full budget credit.'],
      caveat,
    };
  }

  const span = Math.max(range.max - range.min, 20);
  const over = price - range.max;
  const raw = clamp(1 - (over / span) * 0.75, 0.2, 0.9);
  const caveat =
    budget === 'under-20'
      ? 'No starter bottle is under RM20, so this is the closest budget-aware option in the illustrative catalogue.'
      : `${product.shortName} is about RM${over} over your ${label} range (illustrative price).`;

  return {
    raw,
    status: raw >= 0.5 ? 'partial' : 'mismatch',
    summary: `${product.priceLabel} is about RM${over} above your ${label} range (illustrative price).`,
    details: [
      ...details,
      `Over-budget penalty: about RM${over} above the top of the selected range.`,
    ],
    caveat,
  };
}

interface UsageEvaluation {
  raw: number;
  status: ScoreStatus;
  summary: string;
  details: string[];
}

function evaluateUsage(product: Product, usage: Usage[]): UsageEvaluation {
  if (usage.length === 0) {
    return { raw: 0, status: 'missing', summary: 'No usage selected.', details: [] };
  }

  const scores = usage.map((item) => product.usageScores[item]);
  const allMissing = scores.every((score) => score === null || score === undefined);
  const raw = allMissing
    ? 0
    : scores.reduce<number>((sum, score) => sum + (score ?? 0), 0) /
      (usage.length * 10);

  const details = usage.map((item) => {
    const score = product.usageScores[item];
    return score === null || score === undefined
      ? `${USAGE_LABELS[item]}: not provided`
      : `${USAGE_LABELS[item]}: ${score}/10 (illustrative)`;
  });

  return {
    raw,
    status: rawToStatus(raw, allMissing),
    summary: allMissing
      ? 'No usage suitability data is provided for the selected activities.'
      : `Average usage suitability is ${(raw * 10).toFixed(1)}/10 across ${usage.length} selected ${usage.length === 1 ? 'activity' : 'activities'} (illustrative).`,
    details,
  };
}

interface PriorityEvaluation {
  raw: number;
  status: ScoreStatus;
  summary: string;
  details: string[];
}

function evaluatePriorities(
  product: Product,
  priorities: Priority[],
): PriorityEvaluation {
  if (priorities.length === 0) {
    return {
      raw: 0,
      status: 'missing',
      summary: 'No priorities selected.',
      details: [],
    };
  }

  const scores = priorities.map((item) => product.priorities[item].score);
  const allMissing = scores.every((score) => score === null || score === undefined);
  const raw = allMissing
    ? 0
    : scores.reduce<number>((sum, score) => sum + (score ?? 0), 0) /
      (priorities.length * 10);

  const details = priorities.map((item) => {
    const assessment = product.priorities[item];
    return assessment.score === null
      ? `${PRIORITY_LABELS[item]}: not provided in illustrative data`
      : `${PRIORITY_LABELS[item]}: ${assessment.score}/10 (illustrative)`;
  });

  return {
    raw,
    status: rawToStatus(raw, allMissing),
    summary: allMissing
      ? 'No priority information is provided for the selected requirements.'
      : `Average priority match is ${(raw * 10).toFixed(1)}/10 across ${priorities.length} selected ${priorities.length === 1 ? 'priority' : 'priorities'} (illustrative).`,
    details,
  };
}

interface DesignEvaluation {
  raw: number;
  status: ScoreStatus;
  summary: string;
  details: string[];
  score: number | null;
}

function evaluateDesign(
  product: Product,
  design: DesignPreference,
): DesignEvaluation {
  const score = product.designScores[design];
  const details = [
    `Preferred design: ${DESIGN_LABELS[design]}.`,
    `Product design family: ${DESIGN_LABELS[product.designCategory]}.`,
  ];

  if (score === null || score === undefined) {
    return {
      raw: 0,
      status: 'missing',
      score: null,
      summary: 'No design-fit estimate is provided for the preferred design.',
      details,
    };
  }

  const raw = score / 10;
  return {
    raw,
    status: rawToStatus(raw),
    score,
    summary: `${product.shortName} rates ${score}/10 against your preferred ${DESIGN_LABELS[design].toLowerCase()} (illustrative design fit).`,
    details,
  };
}

function buildReasons(
  product: Product,
  answers: QuestionnaireAnswers,
  components: ScoreComponent[],
): RecommendationReason[] {
  const reasons: RecommendationReason[] = [];
  const budget = components.find((item) => item.key === 'budget');
  const design = components.find((item) => item.key === 'design');
  const designPreference = answers.design as DesignPreference;

  if (budget?.status === 'match') {
    reasons.push({
      title: 'Fits your budget',
      description: budget.summary,
      icon: 'budget',
    });
  } else if (budget?.status === 'partial') {
    reasons.push({
      title: 'Closest available budget fit',
      description: budget.details[0]
        ? `${budget.summary} ${budget.details[0]}`
        : budget.summary,
      icon: 'budget',
    });
  }

  if (design && design.rawScore >= 0.7) {
    reasons.push({
      title: 'Matches your bottle design preference',
      description: `${product.shortName} rates ${(design.rawScore * 10).toFixed(0)}/10 for ${DESIGN_LABELS[designPreference].toLowerCase()} (illustrative design fit).`,
      icon: 'design',
    });
  }

  const sortedUsage = answers.usage
    .map((item) => ({ item, score: product.usageScores[item] }))
    .filter(
      (entry): entry is { item: Usage; score: number } =>
        entry.score !== null && entry.score >= MATCHED_SCORE_THRESHOLD,
    )
    .sort((a, b) => b.score - a.score);

  if (sortedUsage.length > 0) {
    const best = sortedUsage[0];
    reasons.push({
      title: `Good fit for ${USAGE_LABELS[best.item].toLowerCase()}`,
      description: `${product.shortName} scores ${best.score}/10 for ${USAGE_LABELS[best.item].toLowerCase()} in the illustrative suitability data.`,
      icon: 'usage',
    });
  }

  const sortedPriorities = answers.priorities
    .map((item) => ({ item, assessment: product.priorities[item] }))
    .filter(
      (entry): entry is { item: Priority; assessment: { score: number; summary: string } } =>
        entry.assessment.score !== null &&
        entry.assessment.score >= MODERATE_SCORE_THRESHOLD,
    )
    .sort((a, b) => b.assessment.score - a.assessment.score);

  for (const entry of sortedPriorities.slice(0, 3)) {
    if (reasons.length >= 5) break;
    reasons.push({
      title: `Matches your ${PRIORITY_LABELS[entry.item].toLowerCase()} priority`,
      description: entry.assessment.summary,
      icon: entry.item,
    });
  }

  if (reasons.length === 0) {
    reasons.push({
      title: 'Best available overall fit',
      description:
        'No starter bottle strongly matches every answer, so this option has the highest combined illustrative score for your combination.',
      icon: 'default',
    });
  }

  return reasons.slice(0, 5);
}

function buildStrengths(
  product: Product,
  answers: QuestionnaireAnswers,
  components: ScoreComponent[],
): string[] {
  const strengths: string[] = [];
  const budget = components.find((item) => item.key === 'budget');
  const design = components.find((item) => item.key === 'design');
  const designPreference = answers.design as DesignPreference;

  if (budget?.status === 'match') {
    strengths.push(
      `Budget: ${product.priceLabel} fits ${BUDGET_LABELS[answers.budget as BudgetBand]} (illustrative price).`,
    );
  }

  if (design && design.rawScore >= 0.8) {
    strengths.push(
      `Design: strong match for ${DESIGN_LABELS[designPreference].toLowerCase()} (${(design.rawScore * 10).toFixed(0)}/10 illustrative).`,
    );
  }

  for (const item of answers.usage) {
    const score = product.usageScores[item];
    if (score !== null && score >= MATCHED_SCORE_THRESHOLD) {
      strengths.push(
        `Usage: strong suitability for ${USAGE_LABELS[item].toLowerCase()} (${score}/10 illustrative).`,
      );
    }
  }

  for (const item of answers.priorities) {
    const score = product.priorities[item].score;
    if (score !== null && score >= STRONG_SCORE_THRESHOLD) {
      strengths.push(
        `Priority: ${PRIORITY_LABELS[item]} scores ${score}/10 (illustrative).`,
      );
    }
  }

  return strengths;
}

function buildMismatches(
  product: Product,
  answers: QuestionnaireAnswers,
  components: ScoreComponent[],
): string[] {
  const mismatches: string[] = [];
  const budget = components.find((item) => item.key === 'budget');
  const design = components.find((item) => item.key === 'design');
  const designPreference = answers.design as DesignPreference;

  if (budget?.status === 'partial' || budget?.status === 'mismatch') {
    mismatches.push(budget.summary);
  }

  if (design && design.rawScore < 0.5) {
    mismatches.push(
      `Design: ${product.shortName} is not a close match for ${DESIGN_LABELS[designPreference].toLowerCase()} (${(design.rawScore * 10).toFixed(0)}/10 illustrative).`,
    );
  }

  for (const item of answers.usage) {
    const score = product.usageScores[item];
    if (score !== null && score < MODERATE_SCORE_THRESHOLD) {
      mismatches.push(
        `Usage: ${USAGE_LABELS[item]} scores only ${score}/10 for ${product.shortName} (illustrative).`,
      );
    }
  }

  for (const item of answers.priorities) {
    const score = product.priorities[item].score;
    if (score !== null && score < MODERATE_SCORE_THRESHOLD) {
      mismatches.push(
        `Priority: ${PRIORITY_LABELS[item]} scores only ${score}/10 for ${product.shortName} (illustrative).`,
      );
    }
  }

  return mismatches;
}

function buildMissingInfo(
  product: Product,
  answers: QuestionnaireAnswers,
): string[] {
  const missing: string[] = [];
  const designPreference = answers.design as DesignPreference;

  for (const item of answers.priorities) {
    if (product.priorities[item].score === null) {
      missing.push(
        `${PRIORITY_LABELS[item]} is not provided in the illustrative data for ${product.shortName}.`,
      );
    }
  }

  for (const item of answers.usage) {
    if (product.usageScores[item] === null) {
      missing.push(
        `${USAGE_LABELS[item]} suitability is not provided in the illustrative data for ${product.shortName}.`,
      );
    }
  }

  const designScore = product.designScores[designPreference];
  if (designScore === null || designScore === undefined) {
    missing.push(
      `A design-fit estimate for ${DESIGN_LABELS[designPreference].toLowerCase()} is not provided for ${product.shortName}.`,
    );
  }

  return missing;
}

function buildSummary(
  product: Product,
  answers: QuestionnaireAnswers,
  score: number,
  components: ScoreComponent[],
  missingInfo: string[],
  mismatches: string[],
): string {
  const budget = components.find((item) => item.key === 'budget');
  const design = components.find((item) => item.key === 'design');
  const positives: string[] = [];

  if (budget?.status === 'match') {
    positives.push(
      `its illustrative price (${product.priceLabel}) fits ${BUDGET_LABELS[answers.budget as BudgetBand]}`,
    );
  }

  const bestPriority = answers.priorities
    .map((item) => ({ item, score: product.priorities[item].score }))
    .filter((entry): entry is { item: Priority; score: number } => entry.score !== null)
    .sort((a, b) => b.score - a.score)[0];

  if (bestPriority && bestPriority.score >= MATCHED_SCORE_THRESHOLD) {
    positives.push(
      `${PRIORITY_LABELS[bestPriority.item].toLowerCase()} scores ${bestPriority.score}/10`,
    );
  }

  const bestUsage = answers.usage
    .map((item) => ({ item, score: product.usageScores[item] }))
    .filter((entry): entry is { item: Usage; score: number } => entry.score !== null)
    .sort((a, b) => b.score - a.score)[0];

  if (bestUsage && bestUsage.score >= MATCHED_SCORE_THRESHOLD) {
    positives.push(
      `it suits ${USAGE_LABELS[bestUsage.item].toLowerCase()}`,
    );
  }

  if (design && design.rawScore >= 0.8) {
    positives.push('it closely matches your preferred design');
  }

  let summary = `${product.shortName} scores ${formatScore(score)}/100 for your answers.`;
  if (positives.length > 0) {
    summary += ` Key reasons: ${positives.join('; ')}.`;
  } else {
    summary +=
      ' No single requirement is a strong match, so this is a compromise based on the combined illustrative score.';
  }

  if (mismatches.length > 0) {
    summary += ` Main trade-off: ${mismatches[0]}`;
  }

  if (missingInfo.length > 0) {
    summary += ` Missing information: ${missingInfo.length} selected requirement${missingInfo.length === 1 ? ' is' : 's are'} not provided.`;
  }

  return summary;
}

function scoreCompleteProduct(
  product: Product,
  budget: BudgetBand,
  design: DesignPreference,
  usage: Usage[],
  priorities: Priority[],
): ScoredProduct {
  const answers: QuestionnaireAnswers = { budget, design, usage, priorities };
  const budgetEval = evaluateBudget(budget, product);
  const usageEval = evaluateUsage(product, usage);
  const priorityEval = evaluatePriorities(product, priorities);
  const designEval = evaluateDesign(product, design);

  const components: ScoreComponent[] = [
    {
      key: 'budget',
      label: 'Budget compatibility',
      weight: SCORING_WEIGHTS.budget,
      weightPercent: Math.round(SCORING_WEIGHTS.budget * 100),
      rawScore: roundTo(budgetEval.raw, 4),
      weightedScore: roundScore(budgetEval.raw * SCORING_WEIGHTS.budget * 100),
      status: budgetEval.status,
      summary: budgetEval.summary,
      details: budgetEval.details,
    },
    {
      key: 'usage',
      label: 'Usage suitability',
      weight: SCORING_WEIGHTS.usage,
      weightPercent: Math.round(SCORING_WEIGHTS.usage * 100),
      rawScore: roundTo(usageEval.raw, 4),
      weightedScore: roundScore(usageEval.raw * SCORING_WEIGHTS.usage * 100),
      status: usageEval.status,
      summary: usageEval.summary,
      details: usageEval.details,
    },
    {
      key: 'priority',
      label: 'Priority matching',
      weight: SCORING_WEIGHTS.priority,
      weightPercent: Math.round(SCORING_WEIGHTS.priority * 100),
      rawScore: roundTo(priorityEval.raw, 4),
      weightedScore: roundScore(priorityEval.raw * SCORING_WEIGHTS.priority * 100),
      status: priorityEval.status,
      summary: priorityEval.summary,
      details: priorityEval.details,
    },
    {
      key: 'design',
      label: 'Design preference',
      weight: SCORING_WEIGHTS.design,
      weightPercent: Math.round(SCORING_WEIGHTS.design * 100),
      rawScore: roundTo(designEval.raw, 4),
      weightedScore: roundScore(designEval.raw * SCORING_WEIGHTS.design * 100),
      status: designEval.status,
      summary: designEval.summary,
      details: designEval.details,
    },
  ];

  const score = roundScore(
    components.reduce((sum, component) => sum + component.weightedScore, 0),
  );
  const missingInfo = buildMissingInfo(product, answers);
  const mismatches = buildMismatches(product, answers, components);
  const strengths = buildStrengths(product, answers, components);
  const reasons = buildReasons(product, answers, components);
  const summary = buildSummary(
    product,
    answers,
    score,
    components,
    missingInfo,
    mismatches,
  );

  const matchedPriorities: PriorityMatch[] = priorities
    .map((priority) => {
      const scoreValue = product.priorities[priority].score;
      return {
        priority,
        label: PRIORITY_LABELS[priority],
        score: scoreValue,
        rating: toMatchRating(scoreValue),
      };
    })
    .filter(
      (entry) => entry.score !== null && entry.score >= MATCHED_SCORE_THRESHOLD,
    )
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  const matchedUsage: UsageMatch[] = usage
    .map((item) => {
      const scoreValue = product.usageScores[item];
      return {
        usage: item,
        label: USAGE_LABELS[item],
        score: scoreValue,
        rating: toMatchRating(scoreValue),
      };
    })
    .filter(
      (entry) => entry.score !== null && entry.score >= MATCHED_SCORE_THRESHOLD,
    )
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  return {
    product,
    rank: 0,
    score,
    scoreBreakdown: components,
    reasons,
    summary,
    strengths,
    mismatches,
    missingInfo,
    matchedPriorities,
    matchedUsage,
    caveat: budgetEval.caveat,
  };
}

/**
 * Scores a single product. Returns null when the questionnaire is incomplete.
 */
export function scoreProduct(
  product: Product,
  answers: QuestionnaireAnswers,
): ScoredProduct | null {
  if (!hasCompleteAnswers(answers)) return null;
  return scoreCompleteProduct(
    product,
    answers.budget as BudgetBand,
    answers.design as DesignPreference,
    answers.usage,
    answers.priorities,
  );
}

function componentRaw(item: ScoredProduct, key: ScoreComponent['key']): number {
  return item.scoreBreakdown.find((component) => component.key === key)?.rawScore ?? 0;
}

/**
 * Deterministic ordering: total score descending, then priority, usage, budget
 * and design raw scores descending, then product id ascending.
 */
function compareScoredProducts(a: ScoredProduct, b: ScoredProduct): number {
  if (b.score !== a.score) return b.score - a.score;
  const tieBreakers: ScoreComponent['key'][] = [
    'priority',
    'usage',
    'budget',
    'design',
  ];
  for (const key of tieBreakers) {
    const difference = componentRaw(b, key) - componentRaw(a, key);
    if (Math.abs(difference) > 1e-9) return difference;
  }
  return a.product.id.localeCompare(b.product.id);
}

export function generateRecommendations(
  answers: QuestionnaireAnswers,
  catalogue: Product[],
): RecommendationOutcome | null {
  if (!hasCompleteAnswers(answers) || catalogue.length === 0) return null;

  const budget = answers.budget as BudgetBand;
  const design = answers.design as DesignPreference;

  const ranked = catalogue
    .map((product) =>
      scoreCompleteProduct(product, budget, design, answers.usage, answers.priorities),
    )
    .sort(compareScoredProducts)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  return {
    top: ranked[0],
    alternatives: ranked.slice(1),
    all: ranked,
    answers: {
      budget: answers.budget,
      design: answers.design,
      usage: [...answers.usage],
      priorities: [...answers.priorities],
    },
    weights: SCORING_WEIGHTS,
  };
}

/** Convenience helper returning only the top scored product. */
export function generateRecommendation(
  answers: QuestionnaireAnswers,
  catalogue: Product[],
): ScoredProduct | null {
  return generateRecommendations(answers, catalogue)?.top ?? null;
}

export function describeAnswers(answers: QuestionnaireAnswers): {
  budget: string;
  design: string;
  usage: string[];
  priorities: string[];
} {
  return {
    budget: answers.budget ? BUDGET_LABELS[answers.budget] : 'Not selected',
    design: answers.design ? DESIGN_LABELS[answers.design] : 'Not selected',
    usage: answers.usage.map((item) => USAGE_LABELS[item]),
    priorities: answers.priorities.map((item) => PRIORITY_LABELS[item]),
  };
}
