import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../services/storage';
import { renderApp, seedAnswers } from '../test/utils';

function cardFor(panel: HTMLElement, heading: string): HTMLElement {
  const headingElement = within(panel).getByRole('heading', { level: 3, name: heading });
  const card = headingElement.closest('article');
  if (!card) throw new Error(`Card for ${heading} not found`);
  return card;
}

describe('Result page: three connected sections', () => {
  it('asks for the questionnaire when no complete answers are stored', () => {
    renderApp('/result');

    expect(
      screen.getByRole('heading', { level: 2, name: 'No recommendation yet' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start the questionnaire/ })).toHaveAttribute(
      'href',
      '/recommendation',
    );
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('calculates Part 1, Part 2 and Part 3 from the stored answers', async () => {
    seedAnswers();
    const { user } = renderApp('/result');

    // Tabs.
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'Part 1Top recommendation',
      'Part 2Why it fits',
      'Part 3Alternatives',
    ]);
    expect(screen.getByRole('tab', { name: 'Part 1: Top recommendation' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'result-panel-1');

    // Part 1: top recommendation.
    let panel = screen.getByRole('tabpanel');
    expect(
      within(panel).getByRole('heading', { level: 1, name: 'TYESO 750 ml Insulated Bottle' }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('Top match · 98.3/100')).toBeInTheDocument();
    expect(within(panel).getByText('Around RM35')).toBeInTheDocument();
    expect(within(panel).getByText(/fits RM30–RM50/)).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Matching priorities' }),
    ).toBeInTheDocument();
    const priorityItems = Array.from(panel.querySelectorAll('.priority-list li')).map((item) =>
      item.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(priorityItems).toEqual(['Capacity10/10', 'Cold retention9/10']);
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Limitations' }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByText('No major mismatch was flagged for your selected answers. All performance values remain illustrative and unverified.'),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('link', { name: /View Product Details/ }),
    ).toHaveAttribute('href', '/product/tyeso-750');
    expect(
      new URL(
        within(panel).getByRole('link', { name: /View Product Details/ }).getAttribute('href') ?? '',
        'https://example.test',
      ).pathname,
    ).toBe('/product/tyeso-750');

    // Part 2: analysis after clicking Continue.
    await user.click(within(panel).getByRole('button', { name: /Continue to analysis/ }));
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'result-panel-2');
    expect(screen.getByRole('tab', { name: 'Part 2: Why it fits' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      within(panel).getByRole('heading', { level: 1, name: 'Analysis for TYESO 750 ml' }),
    ).toBeInTheDocument();
    expect(document.querySelector('.score-ring')).toHaveAttribute(
      'aria-label',
      'Rule-based match score 98.3 out of 100',
    );
    expect(document.querySelector('.score-ring')).toHaveTextContent('98.3');

    // Reasons.
    expect(
      within(panel).getByRole('heading', { level: 3, name: 'Fits your budget' }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', {
        level: 3,
        name: 'Matches your bottle design preference',
      }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 3, name: 'Good fit for outdoor activities' }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 3, name: 'Matches your capacity priority' }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 3, name: 'Matches your cold retention priority' }),
    ).toBeInTheDocument();

    // Transparent score breakdown cards with the required weights.
    const budgetCard = cardFor(panel, 'Budget compatibility');
    expect(budgetCard).toHaveTextContent('30% of total score');
    expect(budgetCard).toHaveTextContent('30.0 pts');
    expect(budgetCard).toHaveTextContent('10.0/10 raw estimate');
    expect(budgetCard).toHaveTextContent('Good match');
    expect(budgetCard).toHaveTextContent('Around RM35 fits your RM30–RM50 budget (illustrative price).');
    expect(within(budgetCard).getByRole('img', { name: /Budget compatibility: 10\.0 out of 10, Good match/ })).toBeInTheDocument();

    const usageCard = cardFor(panel, 'Usage suitability');
    expect(usageCard).toHaveTextContent('25% of total score');
    expect(usageCard).toHaveTextContent('25.0 pts');
    expect(usageCard).toHaveTextContent('Good match');
    expect(usageCard).toHaveTextContent('Outdoor activities: 10/10 (illustrative)');

    const priorityCard = cardFor(panel, 'Priority matching');
    expect(priorityCard).toHaveTextContent('35% of total score');
    expect(priorityCard).toHaveTextContent('33.3 pts');
    expect(priorityCard).toHaveTextContent('9.5/10 raw estimate');
    expect(priorityCard).toHaveTextContent('Capacity: 10/10 (illustrative)');
    expect(priorityCard).toHaveTextContent('Cold retention: 9/10 (illustrative)');

    const designCard = cardFor(panel, 'Design preference');
    expect(designCard).toHaveTextContent('10% of total score');
    expect(designCard).toHaveTextContent('10.0 pts');
    expect(designCard).toHaveTextContent('10.0/10 raw estimate');
    expect(designCard).toHaveTextContent(
      'Preferred design: Large-capacity travel format.',
    );
    expect(designCard).toHaveTextContent('Product design family: Large-capacity travel format.');

    // Advantages, disadvantages and specifications.
    expect(within(panel).getByRole('heading', { level: 2, name: 'Advantages' })).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Disadvantages and trade-offs' }),
    ).toBeInTheDocument();
    expect(within(panel).getByText(/Budget: Around RM35 fits RM30–RM50/)).toBeInTheDocument();
    expect(
      within(panel).getByText('No major mismatch was flagged for your selected answers. Illustrative data may still differ from the real product.'),
    ).toBeInTheDocument();

    expect(
      within(panel).getByRole('heading', { level: 2, name: 'Important specifications' }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('750 ml (illustrative)')).toBeInTheDocument();
    expect(within(panel).getByText('Stainless steel (unverified)')).toBeInTheDocument();
    expect(within(panel).getByText(/^8\/10 illustrative ·/)).toBeInTheDocument();

    // Missing/unverified notice and answers used.
    expect(
      within(panel).getByText('Missing or unverified information'),
    ).toBeInTheDocument();
    expect(
      within(panel).getByText(/Illustrative starter data — prices, specifications and performance scores are unverified estimates/),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole('heading', { level: 2, name: 'What BottleWise used' }),
    ).toBeInTheDocument();
    expect(within(panel).getAllByText('RM30–RM50').length).toBeGreaterThan(0);
    expect(within(panel).getAllByText('Capacity · Cold retention').length).toBeGreaterThan(0);
    expect(
      within(panel).getByRole('link', { name: /Edit answers/ }),
    ).toHaveAttribute('href', '/recommendation');

    // Part 3: alternatives.
    await user.click(within(panel).getByRole('button', { name: /Continue to alternatives/ }));
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'result-panel-3');
    expect(
      within(panel).getByRole('heading', { level: 1, name: 'Other ranked options' }),
    ).toBeInTheDocument();
    const topPickNote = panel.querySelector('.alternative-top-actions p');
    expect(topPickNote).toHaveTextContent('Top pick: TYESO 750 ml');
    expect(topPickNote).toHaveTextContent('98.3');
    expect(topPickNote).toHaveTextContent('/100');

    const alternatives = Array.from(panel.querySelectorAll('.alternative-card'));
    expect(alternatives).toHaveLength(3);
    const firstAlternative = alternatives[0] as HTMLElement;
    expect(
      within(firstAlternative).getByRole('link', { name: 'TYESO Sport Lid' }),
    ).toHaveAttribute('href', '/product/tyeso-sport');
    expect(firstAlternative).toHaveTextContent('#2');
    expect(firstAlternative).toHaveTextContent('87.5');
    expect(firstAlternative).toHaveTextContent('-10.8 pts vs top pick');
    expect(within(firstAlternative).getByRole('link', { name: /View details/ })).toHaveAttribute(
      'href',
      '/product/tyeso-sport',
    );
    expect(within(firstAlternative).getByRole('button', { name: 'Compare' })).toBeInTheDocument();
    expect(
      within(firstAlternative).getByRole('button', { name: 'Add to Favorites' }),
    ).toBeInTheDocument();

    const secondAlternative = alternatives[1] as HTMLElement;
    expect(
      within(secondAlternative).getByRole('link', { name: 'TYESO 600 ml' }),
    ).toHaveAttribute('href', '/product/tyeso-600');
    expect(secondAlternative).toHaveTextContent('71.8');
    expect(secondAlternative).toHaveTextContent('-26.5 pts vs top pick');
    const thirdAlternative = alternatives[2] as HTMLElement;
    expect(
      within(thirdAlternative).getByRole('link', { name: 'TYESO Pastel' }),
    ).toHaveAttribute('href', '/product/tyeso-pastel');
    expect(thirdAlternative).toHaveTextContent('64.8');
    expect(thirdAlternative).toHaveTextContent('-33.5 pts vs top pick');

    // Back to top pick returns to Part 1.
    await user.click(within(panel).getByRole('button', { name: 'Back to top pick' }));
    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'result-panel-1');
    expect(
      screen.getByRole('heading', { level: 1, name: 'TYESO 750 ml Insulated Bottle' }),
    ).toBeInTheDocument();
  });

  it('toggles favorite and compare from the top recommendation with feedback', async () => {
    seedAnswers();
    const { user } = renderApp('/result');
    const panel = screen.getByRole('tabpanel');

    // Favorite.
    await user.click(within(panel).getByRole('button', { name: 'Add to Favorites' }));
    expect(
      within(panel).getByRole('button', { name: 'Saved to Favorites' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Saved TYESO 750 ml Insulated Bottle to Favorites.',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-750"]');

    // Toggle favorite off again.
    await user.click(within(panel).getByRole('button', { name: 'Saved to Favorites' }));
    expect(
      within(panel).getByRole('button', { name: 'Add to Favorites' }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Removed TYESO 750 ml Insulated Bottle from Favorites.',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('[]');

    // Compare.
    await user.click(within(panel).getByRole('button', { name: 'Add to compare' }));
    expect(
      within(panel).getByRole('button', { name: 'Remove from compare' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Added TYESO 750 ml Insulated Bottle to your comparison.',
    );
    expect(screen.getByRole('link', { name: /Open comparison/ })).toHaveAttribute(
      'href',
      '/compare',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-750"]');

    // Remove from compare again.
    await user.click(within(panel).getByRole('button', { name: 'Remove from compare' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Removed TYESO 750 ml Insulated Bottle from your comparison.',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('[]');
  });

  it('supports alternative favorites, compare and restart with confirmation', async () => {
    seedAnswers();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { container, user } = renderApp('/result');

    await user.click(screen.getByRole('tab', { name: 'Part 3: Alternatives' }));
    const firstAlternative = container.querySelector('.alternative-card') as HTMLElement;

    // Compare the sport alternative.
    await user.click(within(firstAlternative).getByRole('button', { name: 'Compare' }));
    expect(
      within(firstAlternative).getByRole('button', { name: 'Remove from compare' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Added TYESO Sport Lid Insulated Bottle to your comparison.',
    );
    const feedback = document.querySelector('.result-feedback');
    if (!feedback) throw new Error('Action feedback missing');
    expect(within(feedback as HTMLElement).getByRole('link', { name: /Open comparison/ })).toHaveAttribute(
      'href',
      '/compare',
    );
    expect(screen.getByRole('link', { name: /Open comparison \(1\/3\)/ })).toHaveAttribute(
      'href',
      '/compare',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-sport"]');

    // Favorite the sport alternative.
    await user.click(within(firstAlternative).getByRole('button', { name: 'Add to Favorites' }));
    expect(
      within(firstAlternative).getByRole('button', { name: 'Saved' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Saved TYESO Sport Lid Insulated Bottle to Favorites.',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-sport"]');

    // Restart is cancelled when confirmation is declined.
    await user.click(screen.getByRole('button', { name: 'Restart Recommendation' }));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Restart the recommendation?'),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Other ranked options' }),
    ).toBeInTheDocument();

    // Restart accepted clears answers and progress but keeps favorites/comparison.
    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Restart Recommendation' }));
    expect(
      screen.getByRole('heading', { level: 2, name: "What's your budget?" }),
    ).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.answers) ?? 'null')).toEqual({
      budget: null,
      design: null,
      usage: [],
      priorities: [],
    });
    // Progress resets to the first question (a removed key also defaults to step 0).
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep) ?? '0').toBe('0');
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-sport"]');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-sport"]');
  });

  it('changes the recommendation, score and missing-data notes when answers change', async () => {
    seedAnswers({
      budget: '30-50',
      design: 'pastel',
      usage: ['daily', 'work'],
      priorities: ['durability'],
    });
    const { container, user } = renderApp('/result');
    const panel = screen.getByRole('tabpanel');

    // Different answers produce a different top pick and calculated score (85.5).
    expect(
      within(panel).getByRole('heading', {
        level: 1,
        name: 'TYESO Stainless Steel Insulated Bottle',
      }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('Top match · 85.5/100')).toBeInTheDocument();
    expect(within(panel).getByText(/fits RM30–RM50/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Part 3: Alternatives' }));
    const cards = Array.from(container.querySelectorAll('.alternative-card')) as HTMLElement[];
    expect(cards).toHaveLength(3);

    // The pastel alternative lacks durability data and is flagged, never scored as a perfect match.
    const pastelCard = cards.find((card) =>
      within(card).queryByRole('link', { name: 'TYESO Pastel' }),
    );
    if (!pastelCard) throw new Error('Pastel alternative card missing');
    expect(pastelCard).toHaveTextContent(
      'Missing data: 1 selected requirement is not provided for this bottle.',
    );
    expect(screen.getAllByText(/Missing data: 1 selected requirement/)).toHaveLength(1);

    // Part 2 for the top pick reflects the selected priority (Durability 8/10).
    await user.click(screen.getByRole('tab', { name: 'Part 2: Why it fits' }));
    const updatedPanel = screen.getByRole('tabpanel');
    const priorityCard = cardFor(updatedPanel, 'Priority matching');
    expect(priorityCard).toHaveTextContent('28.0 pts');
    expect(priorityCard).toHaveTextContent('Durability: 8/10 (illustrative)');
    const designCard = cardFor(updatedPanel, 'Design preference');
    expect(designCard).toHaveTextContent('5.0 pts');
    expect(designCard).toHaveTextContent('5.0/10 raw estimate');
    expect(designCard).toHaveTextContent('Partial match');
    expect(designCard).toHaveTextContent(
      'TYESO 600 ml rates 5/10 against your preferred pastel lifestyle finish (illustrative design fit).',
    );
  });

  it('shows a budget caveat when no bottle sits inside the selected band', () => {
    seedAnswers({
      budget: 'under-20',
      design: 'classic',
      usage: ['daily', 'work'],
      priorities: ['material', 'leak'],
    });
    renderApp('/result');
    const panel = screen.getByRole('tabpanel');

    expect(
      within(panel).getByRole('heading', {
        level: 1,
        name: 'TYESO Stainless Steel Insulated Bottle',
      }),
    ).toBeInTheDocument();
    expect(within(panel).getByText('Top match · 79.3/100')).toBeInTheDocument();
    expect(within(panel).getByText('Budget note')).toBeInTheDocument();
    expect(
      within(panel).getByText(
        'No starter bottle is under RM20, so this is the closest budget-aware option in the illustrative catalogue.',
      ),
    ).toBeInTheDocument();
  });
});
