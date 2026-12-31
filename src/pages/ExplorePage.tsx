import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';
import { useAppData } from '../context/appData';
import {
  BUDGET_LABELS,
  BUDGET_ORDER,
  DESIGN_LABELS,
  DESIGN_ORDER,
} from '../data/questionnaire';
import {
  CATEGORY_LABELS,
  PRODUCT_DATA_NOTICE,
  products,
} from '../data/products';
import {
  generateRecommendations,
  isPriceInBudgetBand,
} from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import type {
  BudgetBand,
  DesignPreference,
  ProductCategory,
} from '../types/product';

type BudgetFilter = 'all' | BudgetBand;
type CategoryFilter = 'all' | ProductCategory;
type DesignFilter = 'all' | DesignPreference;
type SortOption = 'featured' | 'price-low' | 'price-high' | 'score';

const categoryOrder: ProductCategory[] = ['everyday', 'travel', 'sport', 'lifestyle'];

export function ExplorePage() {
  usePageTitle('Explore');
  const { answers } = useAppData();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [design, setDesign] = useState<DesignFilter>('all');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');

  const recommendation = useMemo(
    () => generateRecommendations(answers, products),
    [answers],
  );

  const scoreById = useMemo(() => {
    const map = new Map<string, number>();
    recommendation?.all.forEach((entry) => map.set(entry.product.id, entry.score));
    return map;
  }, [recommendation]);

  // If saved answers are cleared elsewhere, fall back to featured order without
  // needing an effect. The select mirrors effectiveSort so the UI stays honest.
  const effectiveSort: SortOption =
    sort === 'score' && !recommendation ? 'featured' : sort;

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const min = minPrice.trim() === '' ? null : Number(minPrice);
    const max = maxPrice.trim() === '' ? null : Number(maxPrice);
    const minValid = min !== null && Number.isFinite(min) ? min : null;
    const maxValid = max !== null && Number.isFinite(max) ? max : null;

    const next = products.filter((product) => {
      const haystack = [
        product.name,
        product.brand,
        product.shortName,
        product.tagline,
        product.description,
        product.specs.bestFor,
        product.badge ?? '',
      ]
        .join(' ')
        .toLowerCase();
      const matchesQuery =
        normalizedQuery.length === 0 || haystack.includes(normalizedQuery);
      const matchesCategory = category === 'all' || product.category === category;
      const matchesDesign = design === 'all' || product.designCategory === design;
      const matchesBudget =
        budgetFilter === 'all' ||
        isPriceInBudgetBand(product.priceValue, budgetFilter);
      const matchesMin = minValid === null || product.priceValue >= minValid;
      const matchesMax = maxValid === null || product.priceValue <= maxValid;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesDesign &&
        matchesBudget &&
        matchesMin &&
        matchesMax
      );
    });

    if (effectiveSort === 'score' && recommendation) {
      return [...next].sort(
        (a, b) => (scoreById.get(b.id) ?? 0) - (scoreById.get(a.id) ?? 0),
      );
    }
    if (effectiveSort === 'price-low') {
      return [...next].sort((a, b) => a.priceValue - b.priceValue);
    }
    if (effectiveSort === 'price-high') {
      return [...next].sort((a, b) => b.priceValue - a.priceValue);
    }
    return next;
  }, [
    budgetFilter,
    category,
    design,
    effectiveSort,
    maxPrice,
    minPrice,
    query,
    recommendation,
    scoreById,
  ]);

  const hasActiveFilters =
    query.trim() !== '' ||
    category !== 'all' ||
    design !== 'all' ||
    budgetFilter !== 'all' ||
    minPrice.trim() !== '' ||
    maxPrice.trim() !== '' ||
    effectiveSort !== 'featured';

  const activeFilterCount =
    (query.trim() !== '' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (design !== 'all' ? 1 : 0) +
    (budgetFilter !== 'all' ? 1 : 0) +
    (minPrice.trim() !== '' || maxPrice.trim() !== '' ? 1 : 0);

  function clearFilters() {
    setQuery('');
    setCategory('all');
    setDesign('all');
    setBudgetFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
  }

  return (
    <div className="page">
      <div className="container">
        <PageHeader
          eyebrow="Illustrative bottle catalogue"
          title="Explore bottles"
          description="Search by product name or brand, combine category, design, budget and price filters, then sort by price or your saved recommendation score."
          actions={
            <span className="count-pill">
              <Sparkles size={15} aria-hidden="true" />
              {filteredProducts.length} of {products.length} bottles
            </span>
          }
        />

        <section className="filter-panel panel" aria-label="Product filters">
          <label className="search-field">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Search bottles by name or brand</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by product name or brand (e.g. TYESO)"
            />
            {query ? (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <div className="filter-block">
            <span className="filter-group__label" id="category-filter-label">
              <SlidersHorizontal size={15} aria-hidden="true" />
              Category
            </span>
            <div className="chip-row" role="group" aria-labelledby="category-filter-label">
              <button
                type="button"
                className={`filter-chip${category === 'all' ? ' is-active' : ''}`}
                aria-pressed={category === 'all'}
                onClick={() => setCategory('all')}
              >
                All categories
              </button>
              {categoryOrder.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`filter-chip${category === value ? ' is-active' : ''}`}
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {CATEGORY_LABELS[value]}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <span className="filter-group__label" id="design-filter-label">
              <SlidersHorizontal size={15} aria-hidden="true" />
              Design
            </span>
            <div className="chip-row" role="group" aria-labelledby="design-filter-label">
              <button
                type="button"
                className={`filter-chip${design === 'all' ? ' is-active' : ''}`}
                aria-pressed={design === 'all'}
                onClick={() => setDesign('all')}
              >
                All designs
              </button>
              {DESIGN_ORDER.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`filter-chip${design === value ? ' is-active' : ''}`}
                  aria-pressed={design === value}
                  onClick={() => setDesign(value)}
                >
                  {DESIGN_LABELS[value]}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-group">
              <span className="filter-group__label" id="budget-filter-label">
                Budget band
              </span>
              <div className="chip-row" role="group" aria-labelledby="budget-filter-label">
                <button
                  type="button"
                  className={`filter-chip${budgetFilter === 'all' ? ' is-active' : ''}`}
                  aria-pressed={budgetFilter === 'all'}
                  onClick={() => setBudgetFilter('all')}
                >
                  All budgets
                </button>
                {BUDGET_ORDER.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`filter-chip${budgetFilter === value ? ' is-active' : ''}`}
                    aria-pressed={budgetFilter === value}
                    onClick={() => setBudgetFilter(value)}
                  >
                    {BUDGET_LABELS[value]}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group filter-group--price">
              <span className="filter-group__label" id="price-filter-label">
                Price range (RM, illustrative)
              </span>
              <div className="price-range" role="group" aria-labelledby="price-filter-label">
                <label>
                  <span className="sr-only">Minimum price in RM</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    placeholder="Min RM"
                    aria-label="Minimum price in RM"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                  />
                </label>
                <span aria-hidden="true">to</span>
                <label>
                  <span className="sr-only">Maximum price in RM</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    placeholder="Max RM"
                    aria-label="Maximum price in RM"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                  />
                </label>
                {minPrice !== '' || maxPrice !== '' ? (
                  <button
                    type="button"
                    className="text-link price-range__clear"
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                    }}
                  >
                    Clear range
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="filter-row filter-row--end">
            <label className="select-field select-field--grow">
              <span>Sort by</span>
              <select
                value={effectiveSort}
                onChange={(event) => setSort(event.target.value as SortOption)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="score" disabled={!recommendation}>
                  Match score (highest first){recommendation ? '' : ' — complete questionnaire first'}
                </option>
              </select>
            </label>

            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                <X size={15} aria-hidden="true" />
                Clear filters
              </button>
            ) : null}
          </div>

          {recommendation ? (
            <p className="filter-note">
              <Sparkles size={14} aria-hidden="true" />
              Match score sorting uses your saved questionnaire answers (highest
              score first).
            </p>
          ) : (
            <p className="filter-note">
              <Sparkles size={14} aria-hidden="true" />
              Complete the{' '}
              <Link className="text-link" to="/recommendation">
                questionnaire
              </Link>{' '}
              to unlock sorting by match score.
            </p>
          )}
        </section>

        {filteredProducts.length > 0 ? (
          <section className="section section--tight" aria-label="Bottle results">
            {activeFilterCount > 0 ? (
              <p className="results-summary" role="status">
                Showing {filteredProducts.length} of {products.length} bottles ·{' '}
                {activeFilterCount} active filter{activeFilterCount === 1 ? '' : 's'}
              </p>
            ) : null}
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  score={
                    effectiveSort === 'score'
                      ? (scoreById.get(product.id) ?? null)
                      : undefined
                  }
                />
              ))}
            </div>
            <p className="fine-print">{PRODUCT_DATA_NOTICE}</p>
          </section>
        ) : (
          <div className="section section--tight">
            <EmptyState
              icon={<Search size={27} />}
              title="No bottles match those filters"
              description="Try a broader search, clear the price range, or remove a category, design or budget filter. The starter catalogue only contains four illustrative TYESO options."
              action={
                <button type="button" className="btn btn-primary" onClick={clearFilters}>
                  Clear all filters
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
