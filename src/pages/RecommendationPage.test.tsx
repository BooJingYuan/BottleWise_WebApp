import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../services/storage';
import { matchingName, renderApp } from '../test/utils';

const budgetLabels = ['Under RM20', 'RM20–RM30', 'RM30–RM50', 'Above RM50'];
const designLabels = [
  'TYESO classic insulated silhouette',
  'Pastel lifestyle finish',
  'Sporty active colourway',
  'Large-capacity travel format',
];
const designImageAlts = [
  'Light blue TYESO classic bottle with a flip lid',
  'Pastel pink TYESO bottle',
  'Yellow and peach TYESO bottle with a sport lid',
  'Tall blue TYESO travel bottle',
];
const usageLabels = [
  'Daily use',
  'Sports',
  'Keeping drinks hot or cold',
  'University or office',
  'Outdoor activities',
];
const priorityLabels = [
  'Heat retention',
  'Cold retention',
  'Leak-proof design',
  'Capacity',
  'Material quality',
  'Appearance and design',
  'Durability',
];

describe('RecommendationPage questionnaire', () => {
  it('validates required answers and supports every Q1 budget and Q2 design option', async () => {
    const { user } = renderApp('/recommendation');

    expect(
      screen.getByRole('heading', { level: 2, name: "What's your budget?" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Question 1 of 4').length).toBeGreaterThan(0);

    // Q1 validation.
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose one budget option before continuing.',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: "What's your budget?" }),
    ).toBeInTheDocument();

    // Every budget option is selectable as a single choice.
    for (const label of budgetLabels) {
      const option = screen.getByRole('radio', { name: matchingName(label) });
      await user.click(option);
      expect(option).toHaveAttribute('aria-checked', 'true');
      for (const other of budgetLabels.filter((item) => item !== label)) {
        expect(
          screen.getByRole('radio', { name: matchingName(other) }),
        ).toHaveAttribute('aria-checked', 'false');
      }
      expect(screen.getByRole('complementary')).toHaveTextContent(label);
    }

    await user.click(screen.getByRole('radio', { name: matchingName('RM20–RM30') }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    // Q2 validation and options with real images.
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Which bottle design do you prefer?',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Question 2 of 4').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose a bottle design before continuing.',
    );

    for (const [index, label] of designLabels.entries()) {
      const option = screen.getByRole('radio', { name: matchingName(label) });
      await user.click(option);
      expect(option).toHaveAttribute('aria-checked', 'true');
      expect(within(option).getByRole('img')).toHaveAttribute('alt', designImageAlts[index]);
      for (const other of designLabels.filter((item) => item !== label)) {
        expect(
          screen.getByRole('radio', { name: matchingName(other) }),
        ).toHaveAttribute('aria-checked', 'false');
      }
    }

    await user.click(
      screen.getByRole('radio', { name: matchingName('TYESO classic insulated silhouette') }),
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'What will you use it for?' }),
    ).toBeInTheDocument();

    // Going back keeps earlier answers so they stay editable.
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(
      screen.getByRole('radio', { name: matchingName('TYESO classic insulated silhouette') }),
    ).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(
      screen.getByRole('radio', { name: matchingName('RM20–RM30') }),
    ).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen.getByRole('radio', { name: matchingName('TYESO classic insulated silhouette') }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('supports every Q3 usage and Q4 priority option as multi-select and reaches the result', async () => {
    const { user } = renderApp('/recommendation');

    await user.click(screen.getByRole('radio', { name: matchingName('Under RM20') }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(
      screen.getByRole('radio', { name: matchingName('Pastel lifestyle finish') }),
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));

    // Q3: no selection shows a validation error.
    expect(
      screen.getByRole('heading', { level: 2, name: 'What will you use it for?' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Select at least one way you plan to use the bottle.',
    );

    // Every usage option is an independently toggleable checkbox.
    for (const label of usageLabels) {
      const option = screen.getByRole('checkbox', { name: matchingName(label) });
      expect(option).toHaveAttribute('aria-checked', 'false');
      await user.click(option);
      expect(option).toHaveAttribute('aria-checked', 'true');
    }
    // Toggle one off and back on.
    const sports = screen.getByRole('checkbox', { name: matchingName('Sports') });
    await user.click(sports);
    expect(sports).toHaveAttribute('aria-checked', 'false');
    await user.click(sports);
    expect(sports).toHaveAttribute('aria-checked', 'true');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    // Q4: all seven priorities are multi-select.
    expect(
      screen.getByRole('heading', { level: 2, name: 'What is most important to you?' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Question 4 of 4').length).toBeGreaterThan(0);

    for (const label of priorityLabels) {
      const option = screen.getByRole('checkbox', { name: matchingName(label) });
      await user.click(option);
      expect(option).toHaveAttribute('aria-checked', 'true');
    }
    const summary = screen.getByRole('complementary');
    priorityLabels.forEach((label) => expect(summary).toHaveTextContent(label));

    // Unselect everything to check the final-step validation.
    for (const label of priorityLabels) {
      await user.click(screen.getByRole('checkbox', { name: matchingName(label) }));
    }
    await user.click(screen.getByRole('button', { name: 'Get My Recommendation' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Select at least one priority.');
    expect(screen.queryByRole('tab', { name: /Part 1/i })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Select at least one priority.');

    await user.click(screen.getByRole('checkbox', { name: matchingName('Durability') }));
    await user.click(screen.getByRole('checkbox', { name: matchingName('Capacity') }));
    await user.click(screen.getByRole('button', { name: 'Get My Recommendation' }));

    // Navigation to the calculated result page.
    expect(
      await screen.findByRole('tab', { name: /Part 1.*Top recommendation/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /TYESO/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Top match · \d+\.\d\/100/)).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /Part 3.*Alternatives/i }),
    ).toBeInTheDocument();
  });

  it('supports arrow, Home and End keys on single-select radio groups', async () => {
    const { user } = renderApp('/recommendation');
    const first = screen.getByRole('radio', { name: matchingName('Under RM20') });
    const second = screen.getByRole('radio', { name: matchingName('RM20–RM30') });
    const last = screen.getByRole('radio', { name: matchingName('Above RM50') });

    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('aria-checked', 'true');
    expect(first).toHaveAttribute('aria-checked', 'false');

    await user.keyboard('{End}');
    expect(last).toHaveFocus();
    expect(last).toHaveAttribute('aria-checked', 'true');

    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-checked', 'true');

    await user.keyboard('{ArrowLeft}');
    expect(last).toHaveFocus();
    expect(last).toHaveAttribute('aria-checked', 'true');
  });

  it('persists progress and answers across refresh and requires confirmation before resetting', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['tyeso-600']));
    window.localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(['tyeso-750']));

    const first = renderApp('/recommendation');
    await first.user.click(
      screen.getByRole('radio', { name: matchingName('RM30–RM50') }),
    );
    await first.user.click(screen.getByRole('button', { name: 'Next' }));
    await first.user.click(
      screen.getByRole('radio', { name: matchingName('Large-capacity travel format') }),
    );
    await first.user.click(screen.getByRole('button', { name: 'Next' }));
    await first.user.click(
      screen.getByRole('checkbox', { name: matchingName('Outdoor activities') }),
    );
    await first.user.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'What is most important to you?' }),
    ).toBeInTheDocument();

    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('3');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.answers) ?? '{}')).toEqual({
      budget: '30-50',
      design: 'travel',
      usage: ['outdoor'],
      priorities: [],
    });
    first.unmount();

    // "Refresh": remount restores both answers and the current question.
    const second = renderApp('/recommendation');
    expect(
      screen.getByRole('heading', { level: 2, name: 'What is most important to you?' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Question 4 of 4').length).toBeGreaterThan(0);
    const summary = screen.getByRole('complementary');
    expect(summary).toHaveTextContent('RM30–RM50');
    expect(summary).toHaveTextContent('Large-capacity travel format');
    expect(summary).toHaveTextContent('Outdoor activities');
    expect(
      screen.getByText(/Progress and answers save automatically/),
    ).toBeInTheDocument();

    // Reset is cancelled when the confirmation is declined.
    await second.user.click(
      screen.getByRole('button', { name: 'Reset all questionnaire answers' }),
    );
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Reset all questionnaire answers and progress?'),
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'What is most important to you?' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toHaveTextContent('Outdoor activities');

    // Accepted reset clears answers and progress but keeps favorites/compare.
    vi.mocked(window.confirm).mockReturnValue(true);
    await second.user.click(
      screen.getByRole('button', { name: 'Reset all questionnaire answers' }),
    );
    expect(
      screen.getByRole('heading', { level: 2, name: "What's your budget?" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Question 1 of 4').length).toBeGreaterThan(0);
    expect(screen.getByRole('complementary')).toHaveTextContent('Not selected yet');
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.answers) ?? 'null')).toEqual({
      budget: null,
      design: null,
      usage: [],
      priorities: [],
    });
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('0');
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-600"]');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-750"]');
  });
});
