import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { AppDataProvider } from '../context/AppDataContext';
import { STORAGE_KEYS } from '../services/storage';
import type { QuestionnaireAnswers } from '../types/questionnaire';

/** Renders the real routes, provider and navigation inside an in-memory router. */
export function renderApp(initialRoute = '/') {
  const user = userEvent.setup();
  const utils = render(
    <AppDataProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </AppDataProvider>,
  );
  return { user, ...utils };
}

/** Answers that make the 750 ml travel bottle the top pick (score 98.3). */
export const travelAnswers: QuestionnaireAnswers = {
  budget: '30-50',
  design: 'travel',
  usage: ['outdoor'],
  priorities: ['capacity', 'cold'],
};

/** Answers that make the sport lid bottle the top pick (score 98.3). */
export const sportAnswers: QuestionnaireAnswers = {
  budget: '30-50',
  design: 'sport',
  usage: ['sports'],
  priorities: ['durability', 'leak'],
};

export function seedAnswers(overrides: Partial<QuestionnaireAnswers> = {}) {
  window.localStorage.setItem(
    STORAGE_KEYS.answers,
    JSON.stringify({ ...travelAnswers, ...overrides }),
  );
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Accessible-name matcher that accepts extra context (for example an option's
 * descriptive image alt text) before or after the visible label.
 */
export function matchingName(value: string): RegExp {
  return new RegExp(escapeRegExp(value));
}
