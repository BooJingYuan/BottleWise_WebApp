import type { Priority, Product, Usage } from './product';
import type { QuestionnaireAnswers } from './questionnaire';

export type ReasonIconKey =
  | 'budget'
  | 'usage'
  | 'design'
  | Priority
  | 'default';

export interface RecommendationReason {
  title: string;
  description: string;
  icon: ReasonIconKey;
}

export type MatchRating = 'strong' | 'moderate' | 'weak' | 'missing';

export interface PriorityMatch {
  priority: Priority;
  label: string;
  score: number | null;
  rating: MatchRating;
}

export interface UsageMatch {
  usage: Usage;
  label: string;
  score: number | null;
  rating: MatchRating;
}

export interface ScoringWeights {
  budget: number;
  usage: number;
  priority: number;
  design: number;
}

export type ScoreStatus = 'match' | 'partial' | 'mismatch' | 'missing';

export interface ScoreComponent {
  key: 'budget' | 'usage' | 'priority' | 'design';
  label: string;
  /** Weight as a fraction of the total score, e.g. 0.3 = 30%. */
  weight: number;
  weightPercent: number;
  /** Dimension score from 0 to 1. Missing evidence scores 0. */
  rawScore: number;
  /** Points contributed to the final 0–100 score. */
  weightedScore: number;
  status: ScoreStatus;
  summary: string;
  details: string[];
}

export interface ScoredProduct {
  product: Product;
  rank: number;
  /** Final weighted score on a 0–100 scale, rounded to one decimal place. */
  score: number;
  scoreBreakdown: ScoreComponent[];
  reasons: RecommendationReason[];
  summary: string;
  strengths: string[];
  mismatches: string[];
  missingInfo: string[];
  matchedPriorities: PriorityMatch[];
  matchedUsage: UsageMatch[];
  caveat?: string;
}

export interface RecommendationOutcome {
  top: ScoredProduct;
  alternatives: ScoredProduct[];
  all: ScoredProduct[];
  answers: QuestionnaireAnswers;
  weights: ScoringWeights;
}
