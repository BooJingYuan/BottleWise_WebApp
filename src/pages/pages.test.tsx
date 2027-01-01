import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../services/storage';
import { matchingName, renderApp, seedAnswers } from '../test/utils';

const featuredOrder = [
  'TYESO Stainless Steel Insulated Bottle',
  'TYESO 750 ml Insulated Bottle',
  'TYESO Sport Lid Insulated Bottle',
  'TYESO Pastel Insulated Bottle',
];

function cardTitles(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('.product-card h3')).map(
    (node) => node.textContent?.trim() ?? '',
  );
}

describe('Home page and navigation', () => {
  it('shows the brand heading, both hero calls to action, featured products and page links', async () => {
    const { container, user } = renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Sip smarter, stay hydrated.' }),
    ).toBeInTheDocument();

    const startLinks = screen.getAllByRole('link', { name: 'Start AI Recommendation' });
    expect(startLinks.length).toBeGreaterThanOrEqual(2);
    startLinks.forEach((link) => expect(link).toHaveAttribute('href', '/recommendation'));

    const exploreLinks = screen.getAllByRole('link', { name: /Explore Products/ });
    expect(exploreLinks.length).toBeGreaterThanOrEqual(2);
    exploreLinks.forEach((link) => expect(link).toHaveAttribute('href', '/explore'));

    // Featured catalogue: all four illustrative products.
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(
      screen.getByText(/Demo product information for academic project purposes/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Illustrative starter data/)).toBeInTheDocument();

    // Links to every major page.
    for (const href of ['/explore', '/compare', '/favorites', '/profile', '/settings']) {
      expect(container.querySelector(`a.quick-link-card[href="${href}"]`)).not.toBeNull();
    }

    // Hero call to action navigates to the questionnaire.
    await user.click(startLinks[0]);
    expect(
      screen.getByRole('heading', { level: 1, name: 'AI Smart Recommendation' }),
    ).toBeInTheDocument();
  });

  it('renders consistent six-item desktop and mobile navigation with active states', async () => {
    const { user } = renderApp('/settings');

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument();

    for (const label of ['Home', 'Explore', 'Compare', 'Favorites', 'Profile', 'Settings']) {
      const links = screen.getAllByRole('link', { name: label });
      expect(links.length).toBe(2);
    }

    const activeSettings = screen.getAllByRole('link', { name: 'Settings' });
    activeSettings.forEach((link) => {
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(link.className).toContain('is-active');
    });

    // Navigate through the primary navigation and confirm active state moves.
    await user.click(screen.getAllByRole('link', { name: 'Explore' })[0]);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Explore bottles' }),
    ).toBeInTheDocument();
    screen.getAllByRole('link', { name: 'Explore' }).forEach((link) => {
      expect(link).toHaveAttribute('aria-current', 'page');
    });
    screen.getAllByRole('link', { name: 'Settings' }).forEach((link) => {
      expect(link).not.toHaveAttribute('aria-current', 'page');
    });

    // Home nav link uses `end` matching and returns home.
    await user.click(screen.getAllByRole('link', { name: 'Home' })[0]);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sip smarter, stay hydrated.' }),
    ).toBeInTheDocument();
  });

  it('renders the not-found page for unknown routes', () => {
    renderApp('/does-not-exist');

    expect(
      screen.getByRole('heading', { level: 2, name: 'That page is not part of BottleWise' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Home/ })).toHaveAttribute('href', '/');
  });
});

describe('Explore page', () => {
  it('searches by brand or product name and shows a clear empty state', async () => {
    const { container, user } = renderApp('/explore');

    expect(screen.getByRole('heading', { level: 1, name: 'Explore bottles' })).toBeInTheDocument();
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(screen.getByText('4 of 4 bottles')).toBeInTheDocument();

    const sort = screen.getByLabelText('Sort by');
    expect(within(sort).getByRole('option', { name: /Match score/ })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'questionnaire' })).toHaveAttribute(
      'href',
      '/recommendation',
    );

    const search = screen.getByRole('searchbox', { name: 'Search bottles by name or brand' });

    // Brand search: all four starter bottles are TYESO.
    await user.type(search, 'TYESO');
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(screen.getByText('4 of 4 bottles')).toBeInTheDocument();

    // Product-name search narrows to the pastel bottle.
    await user.clear(search);
    await user.type(search, 'Pastel');
    expect(cardTitles(container)).toEqual(['TYESO Pastel Insulated Bottle']);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 4 bottles · 1 active filter');

    // Clear search button restores the full catalogue.
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(search).toHaveValue('');

    // No-match state.
    await user.type(search, 'zzzz');
    expect(cardTitles(container)).toEqual([]);
    expect(
      screen.getByRole('heading', { level: 2, name: 'No bottles match those filters' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(search).toHaveValue('');
  });

  it('combines category, design, budget and price filters and sorts by price', async () => {
    const { container, user } = renderApp('/explore');

    // Category + design combination.
    await user.click(screen.getByRole('button', { name: 'Travel' }));
    expect(cardTitles(container)).toEqual(['TYESO 750 ml Insulated Bottle']);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 4 bottles · 1 active filter');

    await user.click(screen.getByRole('button', { name: 'Large-capacity travel format' }));
    expect(cardTitles(container)).toEqual(['TYESO 750 ml Insulated Bottle']);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 4 bottles · 2 active filters');

    // Adding a conflicting budget filter produces the empty state.
    await user.click(screen.getByRole('button', { name: 'RM20–RM30' }));
    expect(cardTitles(container)).toEqual([]);
    expect(
      screen.getByRole('heading', { level: 2, name: 'No bottles match those filters' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(cardTitles(container)).toEqual(featuredOrder);

    // Budget band filter uses inclusive range boundaries (RM30 bottle fits RM20–RM30).
    await user.click(screen.getByRole('button', { name: 'RM20–RM30' }));
    expect(cardTitles(container)).toEqual(['TYESO Stainless Steel Insulated Bottle']);
    await user.click(screen.getByRole('button', { name: 'Above RM50' }));
    expect(cardTitles(container)).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'All budgets' }));
    expect(cardTitles(container)).toEqual(featuredOrder);

    // Price range (min / max RM).
    const minPrice = screen.getByLabelText('Minimum price in RM');
    const maxPrice = screen.getByLabelText('Maximum price in RM');
    await user.type(minPrice, '33');
    await user.type(maxPrice, '35');
    expect(cardTitles(container)).toEqual([
      'TYESO 750 ml Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 2 of 4 bottles · 1 active filter');

    const sort = screen.getByLabelText('Sort by');
    await user.selectOptions(sort, 'price-high');
    expect(cardTitles(container)).toEqual([
      'TYESO 750 ml Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
    ]);
    await user.selectOptions(sort, 'price-low');
    expect(cardTitles(container)).toEqual([
      'TYESO Pastel Insulated Bottle',
      'TYESO 750 ml Insulated Bottle',
    ]);

    await user.click(screen.getByRole('button', { name: 'Clear range' }));
    expect(minPrice).toHaveValue(null);
    expect(maxPrice).toHaveValue(null);
    // Price sort stays active across the whole catalogue: 30, 32, 34, 35.
    expect(cardTitles(container)).toEqual([
      'TYESO Stainless Steel Insulated Bottle',
      'TYESO Sport Lid Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
      'TYESO 750 ml Insulated Bottle',
    ]);

    await user.selectOptions(sort, 'price-high');
    expect(cardTitles(container)).toEqual([
      'TYESO 750 ml Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
      'TYESO Sport Lid Insulated Bottle',
      'TYESO Stainless Steel Insulated Bottle',
    ]);

    // Clear filters resets sorting back to featured as well.
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(cardTitles(container)).toEqual(featuredOrder);
    expect(sort).toHaveValue('featured');
  });

  it('sorts by the saved recommendation score, saves favorites and enforces the compare limit', async () => {
    seedAnswers();
    const { container, user } = renderApp('/explore');

    const sort = screen.getByLabelText('Sort by');
    expect(within(sort).getByRole('option', { name: /Match score/ })).toBeEnabled();
    await user.selectOptions(sort, 'score');

    expect(cardTitles(container)).toEqual([
      'TYESO 750 ml Insulated Bottle',
      'TYESO Sport Lid Insulated Bottle',
      'TYESO Stainless Steel Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
    ]);
    const scoreBadges = container.querySelectorAll('.product-card__score');
    expect(scoreBadges).toHaveLength(4);
    expect(scoreBadges[0]).toHaveTextContent('98.3/100 match');
    expect(scoreBadges[1]).toHaveTextContent('87.5/100 match');
    expect(screen.getByText(/Match score sorting uses your saved questionnaire answers/)).toBeInTheDocument();

    // Favorites toggle on the product card persists through the central store.
    const saveButton = screen.getByRole('button', {
      name: 'Save TYESO 750 ml Insulated Bottle to favorites',
    });
    await user.click(saveButton);
    expect(
      screen.getByRole('button', { name: 'Remove TYESO 750 ml Insulated Bottle from favorites' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-750"]');

    // Compare limit: three products can be added; the fourth is rejected with a notice.
    for (let index = 0; index < 3; index += 1) {
      await user.click(screen.getAllByRole('button', { name: 'Add to compare' })[0]);
    }
    expect(screen.getAllByRole('button', { name: 'In comparison' })).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Add to compare' })).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.compare) ?? '[]')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Add to compare' }));
    expect(screen.getByText('Compare list is full (3 max). Remove one first.')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.compare) ?? '[]')).toHaveLength(3);
  });
});

describe('Product details page', () => {
  it('shows gallery, specifications, verification status, pros and cons, and toggles favorite/compare', async () => {
    const { user } = renderApp('/product/tyeso-600');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'TYESO Stainless Steel Insulated Bottle',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Around RM30')).toBeInTheDocument();
    expect(screen.getByText(/Estimated price · illustrative data, not a live retail quote/)).toBeInTheDocument();

    // Verification status chips and illustrations.
    expect(screen.getAllByText(/unverified/).length).toBeGreaterThanOrEqual(3);

    // Gallery: two images, thumbnail selection swaps the main image.
    const firstImage = screen.getByRole('img', {
      name: 'Light blue TYESO bottle with a flip lid on a transparent background',
    });
    expect(firstImage).toBeInTheDocument();
    const thumbnails = screen.getByRole('group', { name: 'Product images' });
    const secondThumb = within(thumbnails).getByRole('button', {
      name: 'Show image 2 of 2 for TYESO 600 ml',
    });
    expect(secondThumb).toHaveAttribute('aria-pressed', 'false');
    await user.click(secondThumb);
    expect(secondThumb).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('img', {
        name: 'Light blue TYESO bottle photographed against a white background',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Light blue TYESO bottle with a flip lid on a transparent background' })).not.toBeInTheDocument();

    // Specifications.
    expect(screen.getByText('600 ml (illustrative)')).toBeInTheDocument();
    expect(screen.getAllByText('Stainless steel (unverified)').length).toBeGreaterThanOrEqual(1);
    const heatTerm = screen.getByText('Heat retention', { selector: 'dt' });
    expect(heatTerm.parentElement?.querySelector('dd')).toHaveTextContent(
      /^8\/10 illustrative — Illustrative profile: positioned for warm drinks/,
    );
    const durabilityTerm = screen.getByText('Durability', { selector: 'dt' });
    expect(durabilityTerm.parentElement?.querySelector('dd')).toHaveTextContent(
      /^8\/10 illustrative — Illustrative durability estimate/,
    );

    // Pros and cons.
    expect(screen.getByRole('heading', { level: 2, name: 'Pros' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Cons' })).toBeInTheDocument();
    expect(screen.getByText('Balanced 600 ml everyday size (illustrative)')).toBeInTheDocument();
    expect(screen.getByText('Smaller capacity than the 750 ml options')).toBeInTheDocument();

    // Favorites toggle.
    const favoriteButton = screen.getByRole('button', { name: 'Add to Favorites' });
    await user.click(favoriteButton);
    expect(screen.getByRole('button', { name: 'Saved to Favorites — remove' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-600"]');
    await user.click(screen.getByRole('button', { name: 'Saved to Favorites — remove' }));
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('[]');

    // Compare toggle and feedback link.
    await user.click(screen.getByRole('button', { name: 'Add to comparison' }));
    expect(screen.getByRole('button', { name: 'Remove from comparison' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Added to your comparison list.');
    expect(
      within(screen.getByRole('status')).getByRole('link', { name: /Open comparison/ }),
    ).toHaveAttribute('href', '/compare');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-600"]');

    // Navigation back to Explore.
    const backLinks = screen.getAllByRole('link', { name: /Back to Explore/ });
    expect(backLinks.length).toBeGreaterThanOrEqual(2);
    backLinks.forEach((link) => expect(link).toHaveAttribute('href', '/explore'));
  });

  it('shows the not-provided value without pretending it is a perfect score', () => {
    renderApp('/product/tyeso-pastel');

    expect(
      screen.getByRole('heading', { level: 1, name: 'TYESO Pastel Insulated Bottle' }),
    ).toBeInTheDocument();
    const durabilityValue = screen.getByText(/^Not provided — Durability is not provided/);
    expect(durabilityValue).toBeInTheDocument();
    // Only one gallery image exists, so no thumbnail group is rendered.
    expect(screen.queryByRole('group', { name: 'Product images' })).not.toBeInTheDocument();
  });

  it('shows an empty state for an unknown product id', () => {
    renderApp('/product/not-a-bottle');

    expect(
      screen.getByRole('heading', { level: 2, name: 'That bottle is not in the catalogue' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Explore' })).toHaveAttribute('href', '/explore');
  });
});

describe('Compare page', () => {
  it('requires two bottles, renders every comparison field with missing data labelled, and manages items', async () => {
    const { user } = renderApp('/compare');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Compare bottles' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Add at least two bottles to compare' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    // Quick add the first bottle from the empty state.
    await user.click(screen.getByRole('button', { name: matchingName('TYESO 600 ml') }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'One more bottle needed' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('1 / 3 selected')).toBeInTheDocument();

    // Add the second bottle via the select control: table unlocks.
    const addSelect = screen.getByLabelText('Add a bottle');
    await user.selectOptions(addSelect, 'tyeso-pastel');
    const table = screen.getByRole('table');
    expect(
      screen.queryByRole('heading', { level: 2, name: 'One more bottle needed' }),
    ).not.toBeInTheDocument();

    // Required comparison rows are present.
    expect(within(table).getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual([
      'Price',
      'Capacity',
      'Material',
      'Heat retention',
      'Cold retention',
      'Leak-proof design',
      'Durability',
      'Usage suitability',
      'Insulation',
      'Lid',
      'Design family',
    ]);
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(within(table).getByRole('link', { name: 'TYESO 600 ml' })).toBeInTheDocument();
    expect(within(table).getByRole('link', { name: 'TYESO Pastel' })).toBeInTheDocument();

    // Price row values.
    const priceRow = within(table).getByRole('rowheader', { name: 'Price' }).closest('tr');
    if (!priceRow) throw new Error('Price row missing');
    const priceCells = within(priceRow).getAllByRole('cell');
    expect(priceCells[0]).toHaveTextContent('Around RM30');
    expect(priceCells[0]).toHaveTextContent('Illustrative, unverified');
    expect(priceCells[1]).toHaveTextContent('Around RM34');

    // Capacity row values (750 vs 600 differentiation not needed here; both 600).
    const capacityRow = within(table).getByRole('rowheader', { name: 'Capacity' }).closest('tr');
    if (!capacityRow) throw new Error('Capacity row missing');
    expect(within(capacityRow).getAllByRole('cell')[0]).toHaveTextContent('600 ml');

    // Heat/cold/leak values are illustrative 0–10 estimates.
    const heatRow = within(table).getByRole('rowheader', { name: 'Heat retention' }).closest('tr');
    if (!heatRow) throw new Error('Heat row missing');
    expect(within(heatRow).getAllByRole('cell')[0]).toHaveTextContent('8/10');
    expect(within(heatRow).getAllByRole('cell')[1]).toHaveTextContent('7/10');

    // Durability: pastel has no data and must be labelled "Not specified".
    const durabilityRow = within(table).getByRole('rowheader', { name: 'Durability' }).closest('tr');
    if (!durabilityRow) throw new Error('Durability row missing');
    const durabilityCells = within(durabilityRow).getAllByRole('cell');
    expect(durabilityCells[0]).toHaveTextContent('8/10');
    expect(durabilityCells[1]).toHaveTextContent('Not specified');

    // Usage suitability row lists the strongest usage estimates.
    const usageRow = within(table).getByRole('rowheader', { name: 'Usage suitability' }).closest('tr');
    if (!usageRow) throw new Error('Usage row missing');
    expect(within(usageRow).getAllByRole('cell')[0]).toHaveTextContent(/Daily use 9\/10/);
    expect(within(usageRow).getAllByRole('cell')[1]).toHaveTextContent(/Daily use 9\/10/);

    // Add a third bottle: the select becomes disabled at the maximum.
    await user.selectOptions(addSelect, 'tyeso-750');
    expect(addSelect).toBeDisabled();
    expect(screen.getByText('3 / 3 selected')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('columnheader')).toHaveLength(4);

    // Remove down to one bottle via the chip remove buttons.
    const remove750 = screen.getAllByRole('button', {
      name: 'Remove TYESO 750 ml Insulated Bottle from comparison',
    });
    await user.click(remove750[0]);
    expect(screen.getByText('2 / 3 selected')).toBeInTheDocument();
    expect(screen.queryByText('TYESO 750 ml')).not.toBeInTheDocument();

    const removePastel = screen.getAllByRole('button', {
      name: 'Remove TYESO Pastel Insulated Bottle from comparison',
    });
    await user.click(removePastel[0]);
    expect(screen.getByText('1 / 3 selected')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'One more bottle needed' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    // Clear all requires confirmation.
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Clear all bottles from your comparison?'),
    );
    expect(screen.getByText('1 / 3 selected')).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Add at least two bottles to compare' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Comparison cleared.');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('[]');
  });

  it('persists comparison items across a remount and marks the recommended bottle', async () => {
    seedAnswers();
    const first = renderApp('/compare');

    await first.user.click(screen.getByRole('button', { name: matchingName('TYESO 600 ml') }));
    await first.user.selectOptions(screen.getByLabelText('Add a bottle'), 'tyeso-750');

    let table = screen.getByRole('table');
    const headers = within(table).getAllByRole('columnheader');
    expect(headers).toHaveLength(3);
    expect(headers[2]).toHaveTextContent('Your match');
    expect(within(table).getByRole('link', { name: 'TYESO 750 ml' })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe(
      '["tyeso-600","tyeso-750"]',
    );

    // Simulated refresh: a brand-new provider restores the same comparison.
    first.unmount();
    renderApp('/compare');
    table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(within(table).getByRole('link', { name: 'TYESO 600 ml' })).toBeInTheDocument();
    expect(within(table).getByRole('link', { name: 'TYESO 750 ml' })).toBeInTheDocument();
    expect(within(table).getByText('Your match')).toBeInTheDocument();
  });
});

describe('Favorites page', () => {
  it('shows an empty state with links to explore and the questionnaire', async () => {
    const { user } = renderApp('/favorites');

    expect(screen.getByRole('heading', { level: 1, name: 'Favorites' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'No saved bottles yet' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore bottles/ })).toHaveAttribute(
      'href',
      '/explore',
    );
    const findLinks = screen.getAllByRole('link', { name: 'Find my bottle' });
    expect(findLinks.length).toBeGreaterThanOrEqual(1);
    findLinks.forEach((link) => expect(link).toHaveAttribute('href', '/recommendation'));

    await user.click(screen.getByRole('link', { name: /Explore bottles/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Explore bottles' })).toBeInTheDocument();
  });

  it('restores saved favorites, supports removal and confirms clearing', async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.favorites,
      JSON.stringify(['tyeso-750', 'tyeso-pastel']),
    );
    const { container, user } = renderApp('/favorites');

    expect(cardTitles(container)).toEqual([
      'TYESO 750 ml Insulated Bottle',
      'TYESO Pastel Insulated Bottle',
    ]);
    expect(screen.getByText('2 saved')).toBeInTheDocument();
    expect(screen.getByText('2 saved bottles')).toBeInTheDocument();

    // Remove one favorite via its heart button.
    await user.click(
      screen.getByRole('button', { name: 'Remove TYESO 750 ml Insulated Bottle from favorites' }),
    );
    expect(cardTitles(container)).toEqual(['TYESO Pastel Insulated Bottle']);
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-pastel"]');

    // Clearing needs confirmation and can be cancelled.
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByRole('button', { name: 'Clear favorites' }));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Remove all saved bottles from Favorites?'),
    );
    expect(cardTitles(container)).toEqual(['TYESO Pastel Insulated Bottle']);

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Clear favorites' }));
    expect(cardTitles(container)).toEqual([]);
    expect(
      screen.getByRole('heading', { level: 2, name: 'No saved bottles yet' }),
    ).toBeInTheDocument();
    expect(screen.getByText('All favorites cleared from this device.')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('[]');
  });
});

describe('Profile page (explicit guest mode)', () => {
  it('starts empty, saves an optional local display name and restores it after remount', async () => {
    const first = renderApp('/profile');

    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByText('No account · no sign-in · no fake authentication')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Guest explorer' })).toBeInTheDocument();
    expect(screen.getByText(/No saved recommendation yet/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'No favorite bottles yet' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Nothing in your comparison list' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Not selected yet', { selector: 'dd' })).toHaveLength(4);

    const nameInput = screen.getByLabelText(/Display name \(optional, stored locally\)/);
    await first.user.type(nameInput, '  Alex  ');
    await first.user.click(screen.getByRole('button', { name: 'Save name' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Alex' })).toBeInTheDocument();
    expect(screen.getByText('Display name saved on this device.')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.profileName)).toBe('"Alex"');

    first.unmount();
    renderApp('/profile');
    expect(screen.getByRole('heading', { level: 2, name: 'Alex' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Display name \(optional, stored locally\)/)).toHaveValue('Alex');
  });

  it('shows the saved recommendation summary, favorites overview and comparison overview', () => {
    seedAnswers();
    window.localStorage.setItem(STORAGE_KEYS.profileName, JSON.stringify('Alex'));
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['tyeso-750']));
    window.localStorage.setItem(
      STORAGE_KEYS.compare,
      JSON.stringify(['tyeso-750', 'tyeso-600']),
    );
    renderApp('/profile');

    expect(screen.getByText('98.3/100 match')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'TYESO 750 ml Insulated Bottle' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View full result/ })).toHaveAttribute('href', '/result');
    expect(screen.getAllByRole('link', { name: 'Edit answers' })[0]).toHaveAttribute(
      'href',
      '/recommendation',
    );

    // Saved answers summary.
    expect(screen.getByText('RM30–RM50')).toBeInTheDocument();
    expect(screen.getByText('Large-capacity travel format')).toBeInTheDocument();
    expect(screen.getByText('Outdoor activities')).toBeInTheDocument();
    expect(screen.getByText('Capacity · Cold retention')).toBeInTheDocument();

    // Favorites overview has the saved bottle and a link to its details.
    expect(screen.getByRole('heading', { level: 3, name: 'TYESO 750 ml' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Open Favorites/ })).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Open comparison \(2\/3\)/ })).toHaveAttribute(
      'href',
      '/compare',
    );
    expect(screen.getByRole('link', { name: /Open Settings/ })).toHaveAttribute('href', '/settings');
  });
});

describe('Settings page', () => {
  it('saves accessibility preferences, applies them to the document and restores them after remount', async () => {
    const first = renderApp('/settings');

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    const reduceMotion = screen.getByRole('checkbox', { name: /Reduce motion/ });
    const largeText = screen.getByRole('checkbox', { name: /Larger text/ });
    expect(reduceMotion).not.toBeChecked();
    expect(largeText).not.toBeChecked();
    expect(document.documentElement.dataset.largeText).toBe('false');
    expect(document.documentElement.dataset.reduceMotion).toBe('false');

    await first.user.click(largeText);
    expect(largeText).toBeChecked();
    expect(document.documentElement.dataset.largeText).toBe('true');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.settings) ?? '{}')).toEqual({
      reduceMotion: false,
      largeText: true,
    });

    await first.user.click(reduceMotion);
    expect(document.documentElement.dataset.reduceMotion).toBe('true');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.settings) ?? '{}')).toEqual({
      reduceMotion: true,
      largeText: true,
    });

    // Application information and documented storage keys.
    expect(screen.getByRole('heading', { level: 2, name: 'Application information' })).toBeInTheDocument();
    expect(screen.getByText('BottleWise Web App (MVP)')).toBeInTheDocument();
    expect(screen.getByText('Rule-based, calculated on this device')).toBeInTheDocument();
    expect(screen.getByText('bottlewise.answers.v1')).toBeInTheDocument();
    expect(screen.getByText('bottlewise.settings.v1')).toBeInTheDocument();

    // Preferences survive a remount (simulated refresh).
    first.unmount();
    renderApp('/settings');
    expect(screen.getByRole('checkbox', { name: /Reduce motion/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Larger text/ })).toBeChecked();
    expect(document.documentElement.dataset.reduceMotion).toBe('true');
    expect(document.documentElement.dataset.largeText).toBe('true');
  });

  it('resets only the questionnaire after confirmation and keeps favorites and comparison', async () => {
    seedAnswers();
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['tyeso-600']));
    window.localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(['tyeso-750']));
    window.localStorage.setItem(STORAGE_KEYS.questionnaireStep, '3');
    const { user } = renderApp('/settings');

    expect(screen.getByText('4 of 4 questions answered · saved at question 4 of 4.')).toBeInTheDocument();
    expect(screen.getByText('RM30–RM50')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View result' })).toHaveAttribute('href', '/result');

    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByRole('button', { name: 'Reset questionnaire' }));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Reset all questionnaire answers and progress?'),
    );
    expect(screen.getByText('RM30–RM50')).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Reset questionnaire' }));

    expect(screen.getByText('Questionnaire answers and progress were reset.')).toBeInTheDocument();
    expect(screen.getByText('No questionnaire answers saved yet.')).toBeInTheDocument();
    expect(screen.getByText('0 of 4 questions answered · saved at question 1 of 4.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset questionnaire' })).toBeDisabled();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.answers) ?? 'null')).toEqual({
      budget: null,
      design: null,
      usage: [],
      priorities: [],
    });
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-600"]');
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-750"]');
    expect(screen.getByText('TYESO 600 ml')).toBeInTheDocument();
    expect(screen.getByText('TYESO 750 ml')).toBeInTheDocument();
  });

  it('manages individual favorites and comparison items and confirms clearing each list', async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.favorites,
      JSON.stringify(['tyeso-600', 'tyeso-750']),
    );
    window.localStorage.setItem(
      STORAGE_KEYS.compare,
      JSON.stringify(['tyeso-750', 'tyeso-pastel']),
    );
    const { user } = renderApp('/settings');

    expect(screen.getByRole('heading', { level: 2, name: 'Favorites (2)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Comparison list (2/3)' })).toBeInTheDocument();

    // Remove one favorite individually.
    await user.click(
      screen.getByRole('button', {
        name: 'Remove TYESO Stainless Steel Insulated Bottle from favorites',
      }),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Favorites (1)' })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["tyeso-750"]');

    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByRole('button', { name: 'Clear favorites' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Favorites (1)' })).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Clear favorites' }));
    expect(screen.getByText('No favorite bottles saved.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear favorites' })).toBeDisabled();
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('[]');

    // Comparison management.
    await user.click(
      screen.getByRole('button', {
        name: 'Remove TYESO 750 ml Insulated Bottle from comparison',
      }),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Comparison list (1/3)' })).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('["tyeso-pastel"]');

    await user.click(screen.getByRole('button', { name: 'Clear comparison' }));
    expect(screen.getByText('No bottles in your comparison list.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear comparison' })).toBeDisabled();
    expect(window.localStorage.getItem(STORAGE_KEYS.compare)).toBe('[]');
  });

  it('resets all BottleWise data after confirmation without touching other localStorage keys', async () => {
    window.localStorage.setItem('other.website', 'do-not-delete');
    seedAnswers();
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['tyeso-600']));
    window.localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(['tyeso-750']));
    window.localStorage.setItem(STORAGE_KEYS.profileName, JSON.stringify('Alex'));
    window.localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ reduceMotion: true, largeText: true }),
    );
    window.localStorage.setItem(STORAGE_KEYS.questionnaireStep, '3');

    const { user } = renderApp('/settings');
    expect(screen.getByRole('checkbox', { name: /Larger text/ })).toBeChecked();
    expect(document.documentElement.dataset.largeText).toBe('true');

    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByRole('button', { name: 'Reset all local data' }));
    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Reset all BottleWise data on this device?'),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Favorites (1)' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Larger text/ })).toBeChecked();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Reset all local data' }));

    expect(screen.getByText('All local BottleWise data was reset to defaults.')).toBeInTheDocument();
    expect(screen.getByText('No questionnaire answers saved yet.')).toBeInTheDocument();
    expect(screen.getByText('No favorite bottles saved.')).toBeInTheDocument();
    expect(screen.getByText('No bottles in your comparison list.')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Reduce motion/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Larger text/ })).not.toBeChecked();
    expect(document.documentElement.dataset.largeText).toBe('false');
    expect(document.documentElement.dataset.reduceMotion).toBe('false');

    expect(window.localStorage.getItem('other.website')).toBe('do-not-delete');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.answers) ?? 'null')).toEqual({
      budget: null,
      design: null,
      usage: [],
      priorities: [],
    });
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.favorites) ?? 'null')).toEqual([]);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.compare) ?? 'null')).toEqual([]);
    expect(window.localStorage.getItem(STORAGE_KEYS.questionnaireStep)).toBe('0');
    expect(window.localStorage.getItem(STORAGE_KEYS.profileName)).toBe('""');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.settings) ?? 'null')).toEqual({
      reduceMotion: false,
      largeText: false,
    });
  });
});
