import type {
  BudgetBand,
  DesignPreference,
  Priority,
  Usage,
} from '../types/product';
import type { QuestionnaireAnswers } from '../types/questionnaire';
import type { AppSettings } from '../types/settings';
import { DEFAULT_SETTINGS } from '../types/settings';

/**
 * Centralised localStorage schema for BottleWise.
 * Every key is namespaced with `bottlewise.` and carries a schema version
 * suffix (`v1`). Bump the suffix and add a migration when a shape changes.
 */
export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  answers: 'bottlewise.answers.v1',
  questionnaireStep: 'bottlewise.questionnaireStep.v1',
  favorites: 'bottlewise.favorites.v1',
  compare: 'bottlewise.compare.v1',
  profileName: 'bottlewise.profileName.v1',
  settings: 'bottlewise.settings.v1',
} as const;

export const MAX_COMPARE_ITEMS = 3;
export const MAX_QUESTIONNAIRE_STEP = 3;

export const EMPTY_ANSWERS: QuestionnaireAnswers = {
  budget: null,
  design: null,
  usage: [],
  priorities: [],
};

export const BUDGET_VALUES: BudgetBand[] = [
  'under-20',
  '20-30',
  '30-50',
  'above-50',
];
export const DESIGN_VALUES: DesignPreference[] = [
  'classic',
  'pastel',
  'sport',
  'travel',
];
export const USAGE_VALUES: Usage[] = [
  'daily',
  'sports',
  'temperature',
  'work',
  'outdoor',
];
export const PRIORITY_VALUES: Priority[] = [
  'heat',
  'cold',
  'leak',
  'capacity',
  'material',
  'appearance',
  'durability',
];

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, allowed: T[]): value is T {
  return typeof value === 'string' && allowed.includes(value as T);
}

export function isBudgetBand(value: unknown): value is BudgetBand {
  return isOneOf(value, BUDGET_VALUES);
}

export function isDesignPreference(value: unknown): value is DesignPreference {
  return isOneOf(value, DESIGN_VALUES);
}

export function isUsage(value: unknown): value is Usage {
  return isOneOf(value, USAGE_VALUES);
}

export function isPriority(value: unknown): value is Priority {
  return isOneOf(value, PRIORITY_VALUES);
}

export function readStorage<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  if (!hasStorage()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  if (!hasStorage()) return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  if (!hasStorage()) return;

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage can be blocked by browser privacy settings; the app keeps working in memory.
  }
}

/** Removes every BottleWise-owned key and leaves unrelated app data untouched. */
export function clearBottleWiseStorage(): void {
  Object.values(STORAGE_KEYS).forEach((key) => removeStorage(key));
}

export function isQuestionnaireAnswers(
  value: unknown,
): value is QuestionnaireAnswers {
  if (!isRecord(value)) return false;

  return (
    (value.budget === null || isBudgetBand(value.budget)) &&
    (value.design === null || isDesignPreference(value.design)) &&
    Array.isArray(value.usage) &&
    value.usage.every(isUsage) &&
    Array.isArray(value.priorities) &&
    value.priorities.every(isPriority)
  );
}

export function isQuestionnaireStep(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_QUESTIONNAIRE_STEP
  );
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

/** Lenient array guard so id lists can drop corrupt entries individually. */
export function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isProfileName(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 40;
}

export function isAppSettings(value: unknown): value is AppSettings {
  return (
    isRecord(value) &&
    typeof value.reduceMotion === 'boolean' &&
    typeof value.largeText === 'boolean'
  );
}

export function sanitizeAnswers(answers: QuestionnaireAnswers): QuestionnaireAnswers {
  return {
    budget: answers.budget,
    design: answers.design,
    usage: [...new Set(answers.usage)].filter(isUsage),
    priorities: [...new Set(answers.priorities)].filter(isPriority),
  };
}

export function readSettings(): AppSettings {
  return readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS, isAppSettings);
}
