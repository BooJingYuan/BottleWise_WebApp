import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { PageHeader } from '../components/PageHeader';
import { useAppData } from '../context/appData';
import {
  CATEGORY_LABELS,
  PRODUCT_DATA_NOTICE,
  getProductById,
  products,
} from '../data/products';
import { DESIGN_LABELS, USAGE_LABELS, USAGE_ORDER } from '../data/questionnaire';
import { generateRecommendations } from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Priority, Product } from '../types/product';

function formatPriority(product: Product, priority: Priority): ReactNode {
  const assessment = product.priorities[priority];
  if (assessment.score === null) {
    return <span className="compare-missing">Not specified</span>;
  }
  return (
    <>
      <strong className="compare-value">{assessment.score}/10</strong>
      <span className="compare-subtle">Illustrative · {assessment.summary}</span>
    </>
  );
}

function formatUsageSuitability(product: Product): ReactNode {
  const entries = USAGE_ORDER.map((usage) => ({
    usage,
    score: product.usageScores[usage],
  })).filter((entry): entry is { usage: (typeof USAGE_ORDER)[number]; score: number } =>
    entry.score !== null && entry.score !== undefined,
  );

  if (entries.length === 0) {
    return <span className="compare-missing">Not specified</span>;
  }

  const top = entries.sort((a, b) => b.score - a.score).slice(0, 2);
  return (
    <>
      <strong className="compare-value">
        {top.map((entry) => `${USAGE_LABELS[entry.usage]} ${entry.score}/10`).join(' · ')}
      </strong>
      <span className="compare-subtle">Illustrative suitability estimates</span>
    </>
  );
}

interface CompareRow {
  label: string;
  value: (product: Product) => ReactNode;
}

const compareRows: CompareRow[] = [
  {
    label: 'Price',
    value: (product) => (
      <>
        <strong className="compare-value">{product.priceLabel}</strong>
        <span className="compare-subtle">Illustrative, unverified</span>
      </>
    ),
  },
  {
    label: 'Capacity',
    value: (product) => (
      <>
        <strong className="compare-value">{product.capacityMl} ml</strong>
        <span className="compare-subtle">{product.specs.capacity}</span>
      </>
    ),
  },
  {
    label: 'Material',
    value: (product) => (
      <>
        <strong className="compare-value">{product.specs.material}</strong>
        <span className="compare-subtle">Starter data, not verified</span>
      </>
    ),
  },
  {
    label: 'Heat retention',
    value: (product) => formatPriority(product, 'heat'),
  },
  {
    label: 'Cold retention',
    value: (product) => formatPriority(product, 'cold'),
  },
  {
    label: 'Leak-proof design',
    value: (product) => formatPriority(product, 'leak'),
  },
  {
    label: 'Durability',
    value: (product) => formatPriority(product, 'durability'),
  },
  {
    label: 'Usage suitability',
    value: (product) => formatUsageSuitability(product),
  },
  {
    label: 'Insulation',
    value: (product) => product.specs.insulation,
  },
  {
    label: 'Lid',
    value: (product) => product.specs.lid,
  },
  {
    label: 'Design family',
    value: (product) => (
      <>
        <strong className="compare-value">{DESIGN_LABELS[product.designCategory]}</strong>
        <span className="compare-subtle">{CATEGORY_LABELS[product.category]} category</span>
      </>
    ),
  },
];

export function ComparePage() {
  usePageTitle('Compare');
  const {
    answers,
    compareIds,
    toggleCompare,
    removeFromCompare,
    clearCompare,
  } = useAppData();
  const [message, setMessage] = useState<string | null>(null);

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => getProductById(id))
        .filter((product): product is Product => Boolean(product)),
    [compareIds],
  );

  const recommendation = useMemo(
    () => generateRecommendations(answers, products),
    [answers],
  );
  const recommendedId = recommendation?.top.product.id;
  const availableProducts = products.filter(
    (product) => !compareIds.includes(product.id),
  );

  function handleAdd(productId: string) {
    if (!productId) return;
    const product = getProductById(productId);
    if (!product) return;

    if (compareIds.length >= 3) {
      setMessage(
        'Your comparison already has three bottles. Remove one before adding another.',
      );
      return;
    }
    toggleCompare(productId);
    setMessage(`Added ${product.shortName} to your comparison.`);
  }

  function handleRemove(product: Product) {
    removeFromCompare(product.id);
    setMessage(`Removed ${product.shortName} from your comparison.`);
  }

  function handleClear() {
    const confirmed = window.confirm(
      'Clear all bottles from your comparison? Favorites and saved answers are kept.',
    );
    if (!confirmed) return;
    clearCompare();
    setMessage('Comparison cleared.');
  }

  return (
    <div className="page compare-page">
      <div className="container">
        <PageHeader
          eyebrow="Side-by-side decision helper"
          title="Compare bottles"
          description="Add at least two bottles (up to three) and compare price, capacity, material, heat and cold retention, leak-proof design, durability and usage suitability. Missing information is labelled clearly."
          actions={
            <span className="count-pill">
              <ArrowLeftRight size={15} aria-hidden="true" />
              {compareProducts.length} / 3 selected
            </span>
          }
        />

        {compareProducts.length === 0 ? (
          <>
            <EmptyState
              icon={<ArrowLeftRight size={28} />}
              title="Add at least two bottles to compare"
              description="Pick bottles from the catalogue below, from Explore, a product page or your recommendation. You can compare up to three options side by side."
              action={
                <Link className="btn btn-primary" to="/explore">
                  Browse bottles
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              }
            />

            <section className="panel quick-add-panel" aria-labelledby="quick-add-title">
              <div className="answer-breakdown__head">
                <div>
                  <span className="eyebrow">Quick add</span>
                  <h2 id="quick-add-title">Add bottles from the catalogue</h2>
                </div>
              </div>
              <div className="quick-add-grid">
                {products.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="quick-add-card"
                    onClick={() => handleAdd(product.id)}
                  >
                    <span className={`quick-add-card__media quick-add-card__media--${product.theme}`}>
                      <img src={product.image} alt="" />
                    </span>
                    <span className="quick-add-card__copy">
                      <strong>{product.shortName}</strong>
                      <small>
                        {product.brand} · {product.priceLabel}
                      </small>
                    </span>
                    <Plus size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
              {message ? (
                <p className="inline-feedback" role="status">
                  {message}
                </p>
              ) : null}
            </section>
          </>
        ) : null}

        {compareProducts.length > 0 ? (
          <>
            <section className="compare-controls panel" aria-label="Comparison controls">
              <label className="select-field select-field--grow">
                <span>Add a bottle</span>
                <select
                  value=""
                  disabled={compareProducts.length >= 3 || availableProducts.length === 0}
                  onChange={(event) => handleAdd(event.target.value)}
                >
                  <option value="">
                    {compareProducts.length >= 3
                      ? 'Three selected — remove one first'
                      : 'Choose from the catalogue'}
                  </option>
                  {availableProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.brand} · {product.shortName} · {product.priceLabel}
                    </option>
                  ))}
                </select>
              </label>

              <div className="compare-controls__chips">
                {compareProducts.map((product) => (
                  <span className="selected-chip" key={product.id}>
                    {product.shortName}
                    <button
                      type="button"
                      onClick={() => handleRemove(product)}
                      aria-label={`Remove ${product.name} from comparison`}
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>

              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>
                <Trash2 size={15} aria-hidden="true" />
                Clear all
              </button>
            </section>

            {message ? (
              <p className="inline-feedback" role="status">
                {message}
              </p>
            ) : null}

            {compareProducts.length === 1 ? (
              <div className="compare-single panel">
                <span className="icon-tile" aria-hidden="true">
                  <Plus size={20} />
                </span>
                <div>
                  <h2>One more bottle needed</h2>
                  <p>
                    You have selected <strong>{compareProducts[0].shortName}</strong>.
                    Add at least one more bottle to unlock the side-by-side table.
                  </p>
                </div>
              </div>
            ) : (
              <section className="compare-table-wrap panel" aria-label="Bottle comparison table">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Specification</th>
                      {compareProducts.map((product) => (
                        <th scope="col" key={product.id}>
                          <div className={`compare-product compare-product--${product.theme}`}>
                            <div className="compare-product__media">
                              <img src={product.image} alt={product.imageAlt} />
                            </div>
                            {product.id === recommendedId ? (
                              <span className="pill-badge pill-badge--tiny">
                                <Sparkles size={12} aria-hidden="true" />
                                Your match
                              </span>
                            ) : null}
                            <Link to={`/product/${product.id}`}>{product.shortName}</Link>
                            <span>{product.priceLabel} · illustrative</span>
                            <button
                              type="button"
                              className="icon-button icon-button--small"
                              onClick={() => handleRemove(product)}
                              aria-label={`Remove ${product.name} from comparison`}
                            >
                              <X size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        {compareProducts.map((product) => (
                          <td key={product.id}>{row.value(product)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            <div className="compare-summary panel">
              <span className="icon-tile" aria-hidden="true">
                <Sparkles size={20} />
              </span>
              <div>
                <h2>
                  {recommendedId &&
                  compareProducts.some((product) => product.id === recommendedId)
                    ? 'Your match is in this comparison'
                    : 'Want a recommendation first?'}
                </h2>
                <p>
                  {recommendedId &&
                  compareProducts.some((product) => product.id === recommendedId)
                    ? 'Compare the illustrative scores and missing-data notes above before choosing. A dash or “Not specified” means the demo dataset has no estimate for that attribute.'
                    : 'Complete the four-question fit check and BottleWise will mark its top match in this table.'}
                </p>
                <div className="button-row">
                  <Link
                    className={`btn btn-sm ${
                      recommendation ? 'btn-primary' : 'btn-secondary'
                    }`}
                    to={recommendation ? '/result' : '/recommendation'}
                  >
                    {recommendation ? 'View recommendation' : 'Start questionnaire'}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-secondary btn-sm" to="/explore">
                    <Plus size={15} aria-hidden="true" />
                    Explore bottles
                  </Link>
                </div>
              </div>
            </div>

            <Notice tone="warning" title="Illustrative comparison">
              {PRODUCT_DATA_NOTICE} Scores are 0–10 estimates used only by the
              rule-based recommender. “Not specified” marks attributes without
              starter data.
            </Notice>
          </>
        ) : null}
      </div>
    </div>
  );
}
