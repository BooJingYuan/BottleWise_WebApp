export type BudgetBand = 'under-20' | '20-30' | '30-50' | 'above-50';

/**
 * Bottle design families used by the questionnaire and product dataset.
 * Each product records how well it represents every design family (0–10).
 */
export type DesignPreference = 'classic' | 'sport' | 'pastel' | 'modern';

export type Usage =
  | 'daily'
  | 'sports'
  | 'temperature'
  | 'work'
  | 'outdoor';

export type Priority =
  | 'heat'
  | 'cold'
  | 'leak'
  | 'capacity'
  | 'material'
  | 'appearance'
  | 'durability';

export type ProductCategory = 'everyday' | 'travel' | 'sport' | 'lifestyle';

export type ProductTheme = 'sky' | 'blue' | 'sunshine' | 'pastel';

/**
 * A single priority assessment.
 * `score` is an illustrative 0–10 estimate. `null` means the starter dataset
 * does not provide information for that attribute — it must never be treated
 * as a perfect score.
 */
export interface PriorityAssessment {
  score: number | null;
  summary: string;
}

export interface ProductSpecs {
  capacity: string;
  material: string;
  insulation: string;
  lid: string;
  weight: string;
  bestFor: string;
}

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductVerification {
  price: 'illustrative';
  specs: 'illustrative';
  performance: 'illustrative';
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  designCategory: DesignPreference;
  priceValue: number;
  priceLabel: string;
  budgetBand: BudgetBand;
  image: string;
  imageAlt: string;
  gallery: ProductImage[];
  theme: ProductTheme;
  capacityMl: number;
  specs: ProductSpecs;
  priorities: Record<Priority, PriorityAssessment>;
  usageScores: Record<Usage, number | null>;
  designScores: Record<DesignPreference, number | null>;
  pros: string[];
  cons: string[];
  badge?: string;
  verification: ProductVerification;
}
