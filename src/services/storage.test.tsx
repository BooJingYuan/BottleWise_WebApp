import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { AppDataProvider } from '../context/AppDataContext';
import { useAppData } from '../context/appData';
import type { Priority, Usage } from '../types/product';
import type { AppSettings } from '../types/settings';
import {
  BUDGET_VALUES,
  DESIGN_VALUES,
  EMPTY_ANSWERS,
  PRIORITY_VALUES,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  USAGE_VALUES,
  clearBottleWiseStorage,
  isAppSettings,
  isBudgetBand,
  isDesignPreference,
  isPriority,
  isProfileName,
  isQuestionnaireAnswers,
  isQuestionnaireStep,
  isUsage,
  readSettings,
  readStorage,
  removeStorage,
  sanitizeAnswers,
  writeStorage,
} from './storage';

const wrapper = ({ children }: { children: ReactNode }) => (
  <AppDataProvider>{children}</AppDataProvider>
);

function renderAppData() {
  return renderHook(() => useAppData(), { wrapper });
}

describe('centralised storage service', () => {
  it('exposes versioned, namespaced keys', () => {
    expect(STORAGE_SCHEMA_VERSION).toBe(1);
    expect(Object.keys(STORAGE_KEYS).sort()).toEqual([
      'answers',
      'compare',
      'favorites',
      'profileName',
      'questionnaireStep',
      'settings',
    ]);
    Object.values(STORAGE_KEYS).forEach((key) => {
      expect(key.startsWith('bottlewise.')).toBe(true);
      expect(key.endsWith('.v1')).toBe(true);
    });
  });

  it('writes, reads, validates and removes values', () => {
    const isPair = (value: unknown): value is { a: number } =>
      Boolean(value) &&
      typeof value === 'object' &&
      typeof (value as { a?: unknown }).a === 'number';

    expect(writeStorage('test.pair', { a: 1 })).toBe(true);
    expect(readStorage('test.pair', { a: 0 }, isPair)).toEqual({ a: 1 });
    expect(readStorage('test.missing', { a: 9 }, isPair)).toEqual({ a: 9 });

    window.localStorage.setItem('test.broken', '{not-json');
    expect(readStorage('test.broken', { a: 5 }, isPair)).toEqual({ a: 5 });

    window.localStorage.setItem('test.invalid', JSON.stringify({ a: 'nope' }));
    expect(readStorage('test.invalid', { a: 6 }, isPair)).toEqual({ a: 6 });

    removeStorage('test.pair');
    expect(window.localStorage.getItem('test.pair')).toBeNull();
  });

  it('validates questionnaire answers, steps, ids and settings', () => {
    expect(isQuestionnaireAnswers(EMPTY_ANSWERS)).toBe(true);
    expect(
      isQuestionnaireAnswers({
        budget: '20-30',
        design: 'classic',
        usage: ['daily', 'sports'],
        priorities: ['leak', 'durability'],
      }),
    ).toBe(true);
    expect(isQuestionnaireAnswers(null)).toBe(false);
    expect(isQuestionnaireAnswers('answers')).toBe(false);
    expect(isQuestionnaireAnswers({ ...EMPTY_ANSWERS, budget: 'under-10' })).toBe(false);
    expect(isQuestionnaireAnswers({ ...EMPTY_ANSWERS, design: 'unknown' })).toBe(false);
    expect(isQuestionnaireAnswers({ ...EMPTY_ANSWERS, usage: ['daily', 'flying'] })).toBe(false);
    expect(isQuestionnaireAnswers({ ...EMPTY_ANSWERS, priorities: ['speed'] })).toBe(false);
    expect(isQuestionnaireAnswers({ ...EMPTY_ANSWERS, usage: 'daily' })).toBe(false);

    BUDGET_VALUES.forEach((value) => expect(isBudgetBand(value)).toBe(true));
    DESIGN_VALUES.forEach((value) => expect(isDesignPreference(value)).toBe(true));
    USAGE_VALUES.forEach((value) => expect(isUsage(value)).toBe(true));
    PRIORITY_VALUES.forEach((value) => expect(isPriority(value)).toBe(true));

    expect(isQuestionnaireStep(0)).toBe(true);
    expect(isQuestionnaireStep(3)).toBe(true);
    expect(isQuestionnaireStep(-1)).toBe(false);
    expect(isQuestionnaireStep(4)).toBe(false);
    expect(isQuestionnaireStep(1.5)).toBe(false);
    expect(isQuestionnaireStep('2')).toBe(false);

    expect(isProfileName('')).toBe(true);
    expect(isProfileName('a'.repeat(40))).toBe(true);
    expect(isProfileName('a'.repeat(41))).toBe(false);
    expect(isProfileName(42)).toBe(false);

    expect(isAppSettings({ reduceMotion: true, largeText: false })).toBe(true);
    expect(isAppSettings({ reduceMotion: 'yes', largeText: false })).toBe(false);
    expect(isAppSettings(null)).toBe(false);
  });

  it('sanitises duplicate and unknown answer values', () => {
    const sanitized = sanitizeAnswers({
      budget: '20-30',
      design: 'classic',
      usage: ['daily', 'daily', 'sports', 'bogus' as Usage],
      priorities: ['leak', 'leak', 'bogus' as Priority],
    });
    expect(sanitized).toEqual({
      budget: '20-30',
      design: 'classic',
      usage: ['daily', 'sports'],
      priorities: ['leak'],
    });
  });

  it('clears only BottleWise-owned keys', () => {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.setItem(key, 'x'));
    window.localStorage.setItem('unrelated.app', 'keep-me');
    window.localStorage.setItem('another.key', 'also-keep');

    clearBottleWiseStorage();

    Object.values(STORAGE_KEYS).forEach((key) => {
      expect(window.localStorage.getItem(key)).toBeNull();
    });
    expect(window.localStorage.getItem('unrelated.app')).toBe('keep-me');
    expect(window.localStorage.getItem('another.key')).toBe('also-keep');
  });

  it('reads default settings when stored settings are invalid', () => {
    expect(readSettings()).toEqual({ reduceMotion: false, largeText: false });
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({ reduceMotion: 'x' }));
    expect(readSettings()).toEqual({ reduceMotion: false, largeText: false });
    const valid: AppSettings = { reduceMotion: true, largeText: true };
    expect(writeStorage(STORAGE_KEYS.settings, valid)).toBe(true);
    expect(readSettings()).toEqual(valid);
  });
});

describe('AppDataProvider persistence (refresh simulation)', () => {
  it('saves and restores answers, step, favorites, compare, name and settings after remount', () => {
    const first = renderAppData();

    act(() => {
      first.result.current.updateAnswers({
        budget: '30-50',
        design: 'travel',
        usage: ['outdoor'],
        priorities: ['capacity', 'cold'],
      });
    });
    act(() => {
      first.result.current.setQuestionnaireStep(2);
    });
    act(() => {
      first.result.current.toggleFavorite('tyeso-750');
    });
    act(() => {
      first.result.current.toggleCompare('tyeso-750');
      first.result.current.toggleCompare('tyeso-600');
    });
    act(() => {
      first.result.current.setProfileName('  Alex  ');
    });
    act(() => {
      first.result.current.updateSettings({ largeText: true });
    });

    expect(window.localStorage.getItem(STORAGE_KEYS.answers)).toContain('"budget":"30-50"');
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('2');
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-750"]');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe(
      '["tyeso-750","tyeso-600"]',
    );
    expect(first.result.current.profileName).toBe('Alex');

    first.unmount();

    const second = renderAppData();
    expect(second.result.current.answers).toEqual({
      budget: '30-50',
      design: 'travel',
      usage: ['outdoor'],
      priorities: ['capacity', 'cold'],
    });
    expect(second.result.current.questionnaireStep).toBe(2);
    expect(second.result.current.favorites).toEqual(['tyeso-750']);
    expect(second.result.current.compareIds).toEqual(['tyeso-750', 'tyeso-600']);
    expect(second.result.current.profileName).toBe('Alex');
    expect(second.result.current.settings).toEqual({ reduceMotion: false, largeText: true });
  });

  it('falls back safely when stored data is corrupted or contains unknown ids', () => {
    window.localStorage.setItem(STORAGE_KEYS.answers, '{broken json');
    window.localStorage.setItem(STORAGE_KEYS.questionnaireStep, '99');
    window.localStorage.setItem(STORAGE_KEYS.favorites, 'not-an-array');
    window.localStorage.setItem(
      STORAGE_KEYS.compare,
      JSON.stringify(['unknown-id', 42, 'tyeso-600', 'tyeso-600']),
    );
    window.localStorage.setItem(STORAGE_KEYS.profileName, JSON.stringify('x'.repeat(80)));
    window.localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ reduceMotion: 'yes', largeText: false }),
    );

    const { result } = renderAppData();
    expect(result.current.answers).toEqual(EMPTY_ANSWERS);
    expect(result.current.questionnaireStep).toBe(0);
    expect(result.current.favorites).toEqual([]);
    expect(result.current.compareIds).toEqual(['tyeso-600']);
    expect(result.current.profileName).toBe('');
    expect(result.current.settings).toEqual({ reduceMotion: false, largeText: false });

    window.localStorage.setItem(
      STORAGE_KEYS.answers,
      JSON.stringify({ budget: 'invalid-band', design: 'classic', usage: ['daily'], priorities: ['leak'] }),
    );
    const invalidAnswers = renderAppData();
    expect(invalidAnswers.result.current.answers).toEqual(EMPTY_ANSWERS);
  });

  it('toggles favorites and removes duplicates', () => {
    const { result } = renderAppData();
    expect(result.current.favorites).toEqual([]);

    act(() => result.current.toggleFavorite('tyeso-sport'));
    expect(result.current.favorites).toEqual(['tyeso-sport']);
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-sport"]');

    act(() => result.current.toggleFavorite('tyeso-sport'));
    expect(result.current.favorites).toEqual([]);

    act(() => result.current.toggleFavorite('not-a-product'));
    expect(result.current.favorites).toEqual([]);

    act(() => result.current.toggleFavorite('tyeso-600'));
    act(() => result.current.clearFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('supports compare toggling, a maximum of three products and removal', () => {
    const { result } = renderAppData();
    let added = false;

    act(() => {
      added = result.current.toggleCompare('tyeso-600');
    });
    expect(added).toBe(true);

    act(() => {
      added = result.current.toggleCompare('tyeso-750');
    });
    expect(added).toBe(true);

    act(() => {
      added = result.current.toggleCompare('tyeso-sport');
    });
    expect(added).toBe(true);
    expect(result.current.compareIds).toHaveLength(3);

    // Fourth product is rejected while at the limit.
    act(() => {
      added = result.current.toggleCompare('tyeso-pastel');
    });
    expect(added).toBe(false);
    expect(result.current.compareIds).toEqual(['tyeso-600', 'tyeso-750', 'tyeso-sport']);

    // Toggling an existing product removes it.
    act(() => {
      added = result.current.toggleCompare('tyeso-600');
    });
    expect(added).toBe(false);
    expect(result.current.compareIds).toEqual(['tyeso-750', 'tyeso-sport']);

    act(() => result.current.removeFromCompare('tyeso-sport'));
    expect(result.current.compareIds).toEqual(['tyeso-750']);

    act(() => {
      added = result.current.toggleCompare('tyeso-pastel');
    });
    expect(added).toBe(true);
    expect(result.current.compareIds).toEqual(['tyeso-750', 'tyeso-pastel']);

    act(() => result.current.clearCompare());
    expect(result.current.compareIds).toEqual([]);
  });

  it('resets only questionnaire answers and progress, preserving favorites and comparison', () => {
    const first = renderAppData();
    act(() => {
      first.result.current.updateAnswers({
        budget: '20-30',
        design: 'classic',
        usage: ['daily'],
        priorities: ['material'],
      });
      first.result.current.setQuestionnaireStep(3);
      first.result.current.toggleFavorite('tyeso-600');
      first.result.current.toggleCompare('tyeso-750');
    });

    act(() => first.result.current.resetQuestionnaire());

    expect(first.result.current.answers).toEqual(EMPTY_ANSWERS);
    expect(first.result.current.questionnaireStep).toBe(0);
    expect(first.result.current.favorites).toEqual(['tyeso-600']);
    expect(first.result.current.compareIds).toEqual(['tyeso-750']);
    expect(readStorage(STORAGE_KEYS.answers, EMPTY_ANSWERS, isQuestionnaireAnswers)).toEqual(
      EMPTY_ANSWERS,
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('0');

    first.unmount();
    const second = renderAppData();
    expect(second.result.current.answers).toEqual(EMPTY_ANSWERS);
    expect(second.result.current.questionnaireStep).toBe(0);
    expect(second.result.current.favorites).toEqual(['tyeso-600']);
    expect(second.result.current.compareIds).toEqual(['tyeso-750']);
  });

  it('resets all BottleWise data to defaults without touching other localStorage keys', () => {
    window.localStorage.setItem('other.website', 'do-not-delete');
    const { result } = renderAppData();

    act(() => {
      result.current.updateAnswers({ budget: 'above-50', design: 'sport' });
      result.current.setQuestionnaireStep(2);
    });
    act(() => {
      result.current.toggleFavorite('tyeso-sport');
      result.current.toggleCompare('tyeso-sport');
      result.current.setProfileName('Sam');
      result.current.updateSettings({ reduceMotion: true, largeText: true });
    });

    act(() => result.current.resetAllData());

    expect(result.current.answers).toEqual(EMPTY_ANSWERS);
    expect(result.current.questionnaireStep).toBe(0);
    expect(result.current.favorites).toEqual([]);
    expect(result.current.compareIds).toEqual([]);
    expect(result.current.profileName).toBe('');
    expect(result.current.settings).toEqual({ reduceMotion: false, largeText: false });
    expect(window.localStorage.getItem('other.website')).toBe('do-not-delete');

    expect(readStorage(STORAGE_KEYS.answers, EMPTY_ANSWERS, isQuestionnaireAnswers)).toEqual(
      EMPTY_ANSWERS,
    );
    expect(readStorage(STORAGE_KEYS.favorites, [], (v): v is string[] => Array.isArray(v))).toEqual(
      [],
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('0');
  });
});
