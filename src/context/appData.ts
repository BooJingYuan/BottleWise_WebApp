import { createContext, useContext } from 'react';
import type { QuestionnaireAnswers } from '../types/questionnaire';
import type { AppSettings } from '../types/settings';

export interface AppDataContextValue {
  answers: QuestionnaireAnswers;
  updateAnswers: (patch: Partial<QuestionnaireAnswers>) => void;
  resetQuestionnaire: () => void;
  questionnaireStep: number;
  setQuestionnaireStep: (step: number) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
  compareIds: string[];
  toggleCompare: (id: string) => boolean;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  profileName: string;
  setProfileName: (name: string) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetAllData: () => void;
}

export const AppDataContext = createContext<AppDataContextValue | null>(null);

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used inside an AppDataProvider');
  }
  return context;
}
