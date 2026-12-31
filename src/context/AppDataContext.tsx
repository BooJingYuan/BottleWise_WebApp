import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { products } from '../data/products';
import {
  EMPTY_ANSWERS,
  MAX_COMPARE_ITEMS,
  MAX_QUESTIONNAIRE_STEP,
  STORAGE_KEYS,
  clearBottleWiseStorage,
  isAppSettings,
  isProfileName,
  isQuestionnaireAnswers,
  isQuestionnaireStep,
  isUnknownArray,
  readStorage,
  removeStorage,
  sanitizeAnswers,
  writeStorage,
} from '../services/storage';
import type { QuestionnaireAnswers } from '../types/questionnaire';
import { DEFAULT_SETTINGS, type AppSettings } from '../types/settings';
import { AppDataContext, type AppDataContextValue } from './appData';

const validIds = new Set(products.map((product) => product.id));

function normalizeIds(value: unknown[]): string[] {
  const strings = value.filter((id): id is string => typeof id === 'string');
  return [...new Set(strings.filter((id) => validIds.has(id)))];
}

function clampStep(step: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(MAX_QUESTIONNAIRE_STEP, Math.max(0, Math.round(step)));
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(() => {
    const stored = readStorage(
      STORAGE_KEYS.answers,
      EMPTY_ANSWERS,
      isQuestionnaireAnswers,
    );
    const sanitized = sanitizeAnswers(stored);
    return {
      budget: sanitized.budget,
      design: sanitized.design,
      usage: [...sanitized.usage],
      priorities: [...sanitized.priorities],
    };
  });

  const [questionnaireStep, setQuestionnaireStepState] = useState<number>(() =>
    readStorage(STORAGE_KEYS.questionnaireStep, 0, isQuestionnaireStep),
  );

  const [favorites, setFavorites] = useState<string[]>(() =>
    normalizeIds(
      readStorage(STORAGE_KEYS.favorites, [], isUnknownArray),
    ),
  );

  const [compareIds, setCompareIds] = useState<string[]>(() =>
    normalizeIds(readStorage(STORAGE_KEYS.compare, [], isUnknownArray)).slice(
      0,
      MAX_COMPARE_ITEMS,
    ),
  );

  const [profileName, setProfileNameState] = useState<string>(() =>
    readStorage(STORAGE_KEYS.profileName, '', isProfileName),
  );

  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = readStorage(
      STORAGE_KEYS.settings,
      DEFAULT_SETTINGS,
      isAppSettings,
    );
    return { reduceMotion: stored.reduceMotion, largeText: stored.largeText };
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.answers, answers);
  }, [answers]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.questionnaireStep, questionnaireStep);
  }, [questionnaireStep]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.compare, compareIds);
  }, [compareIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.profileName, profileName);
  }, [profileName]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reduceMotion = String(settings.reduceMotion);
    root.dataset.largeText = String(settings.largeText);
    return () => {
      delete root.dataset.reduceMotion;
      delete root.dataset.largeText;
    };
  }, [settings]);

  const updateAnswers = useCallback((patch: Partial<QuestionnaireAnswers>) => {
    setAnswers((current) => ({ ...current, ...patch }));
  }, []);

  const resetQuestionnaire = useCallback(() => {
    setAnswers({ budget: null, design: null, usage: [], priorities: [] });
    setQuestionnaireStepState(0);
    removeStorage(STORAGE_KEYS.answers);
    removeStorage(STORAGE_KEYS.questionnaireStep);
  }, []);

  const setQuestionnaireStep = useCallback((step: number) => {
    setQuestionnaireStepState(clampStep(step));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    if (!validIds.has(id)) return;
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  const toggleCompare = useCallback(
    (id: string): boolean => {
      if (!validIds.has(id)) return false;

      if (compareIds.includes(id)) {
        setCompareIds((current) => current.filter((item) => item !== id));
        return false;
      }
      if (compareIds.length >= MAX_COMPARE_ITEMS) return false;

      setCompareIds((current) =>
        current.includes(id) ? current : [...current, id].slice(0, MAX_COMPARE_ITEMS),
      );
      return true;
    },
    [compareIds],
  );

  const removeFromCompare = useCallback((id: string) => {
    setCompareIds((current) => current.filter((item) => item !== id));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const setProfileName = useCallback((name: string) => {
    setProfileNameState(name.trim().slice(0, 40));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const resetAllData = useCallback(() => {
    setAnswers({ budget: null, design: null, usage: [], priorities: [] });
    setQuestionnaireStepState(0);
    setFavorites([]);
    setCompareIds([]);
    setProfileNameState('');
    setSettings({ ...DEFAULT_SETTINGS });
    clearBottleWiseStorage();
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      answers,
      updateAnswers,
      resetQuestionnaire,
      questionnaireStep,
      setQuestionnaireStep,
      favorites,
      toggleFavorite,
      clearFavorites,
      compareIds,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      profileName,
      setProfileName,
      settings,
      updateSettings,
      resetAllData,
    }),
    [
      answers,
      updateAnswers,
      resetQuestionnaire,
      questionnaireStep,
      setQuestionnaireStep,
      favorites,
      toggleFavorite,
      clearFavorites,
      compareIds,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      profileName,
      setProfileName,
      settings,
      updateSettings,
      resetAllData,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
