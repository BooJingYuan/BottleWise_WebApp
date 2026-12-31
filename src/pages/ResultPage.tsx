import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Compass,
  Flame,
  Heart,
  Layers,
  Maximize2,
  Palette,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { useAppData } from '../context/appData';
import { PRODUCT_DATA_NOTICE, products } from '../data/products';
import {
  describeAnswers,
  formatScore,
  generateRecommendations,
} from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import type {
  ReasonIconKey,
  ScoreStatus,
  ScoredProduct,
} from '../types/recommendation';

const reasonIcons: Record<ReasonIconKey, LucideIcon> = {
  budget: Wallet,
  usage: Compass,
  design: Sparkles,
  heat: Flame,
  cold: Snowflake,
  leak: ShieldCheck,
  capacity: Maximize2,
  material: Layers,
  appearance: Palette,
  durability: Wrench,
  default: Sparkles,
};

const partLabels = [
  { number: 1, label: 'Top recommendation' },
  { number: 2, label: 'Why it fits' },
  { number: 3, label: 'Alternatives' },
] as const;

const statusLabels: Record<ScoreStatus, string> = {
  match: 'Good match',
  partial: 'Partial match',
  mismatch: 'Mismatch',
  missing: 'Missing data',
};

export function ResultPage() {
  usePageTitle('Your recommendation');
  const navigate = useNavigate();
  const {
    answers,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
    resetQuestionnaire,
  } = useAppData();
  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const outcome = useMemo(
    () => generateRecommendations(answers, products),
    [answers],
  );

  if (!outcome) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <EmptyState
            icon={<Sparkles size={28} />}
            title="No recommendation yet"
            description="Answer the four quick questions first. BottleWise uses your budget, routine, priorities and design preference to suggest a match."
            action={
              <Link className="btn btn-primary" to="/recommendation">
                Start the questionnaire
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { top, alternatives, all } = outcome;
  const {
    product,
    score,
    reasons,
    summary,
    strengths,
    mismatches,
    missingInfo,
    matchedPriorities,
    scoreBreakdown,
    caveat,
  } = top;
  const answerSummary = describeAnswers(answers);
  const isFavorite = favorites.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  function handleCompareToggle(target: { id: string; name: string }) {
    const wasIncluded = compareIds.includes(target.id);
    const added = toggleCompare(target.id);
    if (!wasIncluded && !added) {
      setActionMessage(
        'Your comparison already has three bottles. Remove one before adding another.',
      );
      return;
    }
    setActionMessage(
      wasIncluded
        ? `Removed ${target.name} from your comparison.`
        : `Added ${target.name} to your comparison.`,
    );
  }

  function handleFavoriteToggle(target: { id: string; name: string }, saved: boolean) {
    toggleFavorite(target.id);
    setActionMessage(
      saved
        ? `Removed ${target.name} from Favorites.`
        : `Saved ${target.name} to Favorites.`,
    );
  }

  function handleRestart() {
    const confirmed = window.confirm(
      'Restart the recommendation? This clears your current answers and questionnaire progress. Favorites and comparison items are kept.',
    );
    if (!confirmed) return;
    resetQuestionnaire();
    navigate('/recommendation');
  }

  function renderAlternative(alternative: ScoredProduct) {
    const altProduct = alternative.product;
    const altFavorite = favorites.includes(altProduct.id);
    const altCompared = compareIds.includes(altProduct.id);
    const difference = alternative.score - score;

    return (
      <article className="alternative-card panel" key={altProduct.id}>
        <Link
          to={`/product/${altProduct.id}`}
          className={`alternative-card__media alternative-card__media--${altProduct.theme}`}
          aria-label={`View ${altProduct.name}`}
        >
          <img src={altProduct.image} alt={altProduct.imageAlt} loading="lazy" />
          <span className="pill-badge alternative-card__rank">#{alternative.rank}</span>
        </Link>

        <div className="alternative-card__body">
          <div className="alternative-card__head">
            <div>
              <span className="eyebrow">Alternative #{alternative.rank}</span>
              <h3>
                <Link to={`/product/${altProduct.id}`}>{altProduct.shortName}</Link>
              </h3>
              <p className="alternative-card__name">{altProduct.name}</p>
            </div>
            <div className="alternative-card__score">
              <strong>{formatScore(alternative.score)}</strong>
              <span>/100</span>
              <small>
                {difference === 0
                  ? 'Tied with top pick'
                  : `${difference.toFixed(1)} pts vs top pick`}
              </small>
            </div>
          </div>

          <div className="alternative-card__meta">
            <span>{altProduct.priceLabel} · illustrative</span>
            <span>{altProduct.capacityMl} ml · illustrative</span>
            <span>{altProduct.brand}</span>
          </div>

          <p className="alternative-card__summary">{alternative.summary}</p>

          {alternative.reasons.length > 0 ? (
            <ul className="tag-list" aria-label="Reasons for this alternative">
              {alternative.reasons.slice(0, 3).map((reason) => (
                <li key={`${reason.icon}-${reason.title}`}>{reason.title}</li>
              ))}
            </ul>
          ) : null}

          {alternative.missingInfo.length > 0 ? (
            <p className="alternative-card__note">
              Missing data: {alternative.missingInfo.length} selected requirement
              {alternative.missingInfo.length === 1 ? ' is' : 's are'} not provided
              for this bottle.
            </p>
          ) : null}

          <div className="button-row alternative-card__actions">
            <Link className="btn btn-secondary btn-sm" to={`/product/${altProduct.id}`}>
              View details
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className={`btn btn-secondary btn-sm${altCompared ? ' is-active' : ''}`}
              aria-pressed={altCompared}
              onClick={() => handleCompareToggle(altProduct)}
            >
              <ArrowLeftRight size={15} aria-hidden="true" />
              {altCompared ? 'Remove from compare' : 'Compare'}
            </button>
            <button
              type="button"
              className={`btn btn-secondary btn-sm${altFavorite ? ' is-active' : ''}`}
              aria-pressed={altFavorite}
              onClick={() => handleFavoriteToggle(altProduct, altFavorite)}
            >
              <Heart
                size={15}
                fill={altFavorite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              {altFavorite ? 'Saved' : 'Add to Favorites'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="page result-page">
      <div className="container">
        <div className="result-topbar">
          <Link className="text-link" to="/recommendation">
            <ArrowLeft size={17} aria-hidden="true" />
            Edit answers
          </Link>
          <span className="pill-badge pill-badge--soft">
            Rule-based · illustrative data
          </span>
        </div>

        <div className="result-tabs" role="tablist" aria-label="Recommendation sections">
          {partLabels.map((item) => {
            const isActive = part === item.number;
            return (
              <button
                key={item.number}
                type="button"
                role="tab"
                id={`result-tab-${item.number}`}
                aria-label={`Part ${item.number}: ${item.label}`}
                aria-selected={isActive}
                aria-controls={`result-panel-${item.number}`}
                className={`result-tab${isActive ? ' is-active' : ''}`}
                onClick={() => setPart(item.number)}
              >
                <span>Part {item.number}</span>
                {item.label}
              </button>
            );
          })}
        </div>

        {actionMessage ? (
          <div className="result-feedback" role="status">
            <span>{actionMessage}</span>
            {compareIds.length > 0 ? (
              <Link className="text-link" to="/compare">
                Open comparison
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        ) : null}

        {part === 1 ? (
          <section
            className="result-panel"
            role="tabpanel"
            id="result-panel-1"
            aria-labelledby="result-tab-1"
          >
            <div className={`result-match-card result-match-card--${product.theme}`}>
              <div className="result-match-card__media">
                <img src={product.image} alt={product.imageAlt} />
                <span className="pill-badge result-match-card__badge">
                  Top match · {formatScore(score)}/100
                </span>
              </div>
              <div className="result-match-card__body">
                <span className="eyebrow">Part 1 · Your top recommendation</span>
                <h1>{product.name}</h1>
                <p className="result-match-card__tagline">
                  {product.brand} · {product.tagline}
                </p>

                <div className="result-score-row">
                  <div className="result-score">
                    <strong>{formatScore(score)}</strong>
                    <span>/100 rule-based match</span>
                  </div>
                  <p>
                    Weighted from budget {Math.round(outcome.weights.budget * 100)}%,
                    usage {Math.round(outcome.weights.usage * 100)}%, priorities{' '}
                    {Math.round(outcome.weights.priority * 100)}% and design{' '}
                    {Math.round(outcome.weights.design * 100)}%. Ranked #1 of{' '}
                    {all.length} illustrative bottles.
                  </p>
                </div>

                <div className="result-price-line">
                  <strong>{product.priceLabel}</strong>
                  <span>Estimated price · illustrative data, not a live retail quote</span>
                </div>

                <p>{product.description}</p>
                <p className="result-summary">{summary}</p>

                {caveat ? (
                  <Notice tone="warning" title="Budget note">
                    {caveat}
                  </Notice>
                ) : null}

                <div className="result-highlight-group">
                  <h2>Matching priorities</h2>
                  {matchedPriorities.length > 0 ? (
                    <ul className="priority-list">
                      {matchedPriorities.map((entry) => (
                        <li key={entry.priority}>
                          <Check size={15} aria-hidden="true" />
                          <span>{entry.label}</span>
                          <strong>{entry.score}/10</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>
                      None of your selected priorities scored 7/10 or higher for
                      this bottle. It is still the best combined illustrative fit
                      for your answers.
                    </p>
                  )}
                </div>

                <div className="result-highlight-group">
                  <h2>Limitations</h2>
                  {mismatches.length > 0 ? (
                    <ul className="dot-list">
                      {mismatches.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>
                      No major mismatch was flagged for your selected answers. All
                      performance values remain illustrative and unverified.
                    </p>
                  )}
                </div>

                <div className="button-row">
                  <Link className="btn btn-primary" to={`/product/${product.id}`}>
                    View Product Details
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setPart(2)}
                  >
                    Continue to analysis
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-secondary${isFavorite ? ' is-active' : ''}`}
                    onClick={() => handleFavoriteToggle(product, isFavorite)}
                    aria-pressed={isFavorite}
                  >
                    <Heart
                      size={17}
                      fill={isFavorite ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    {isFavorite ? 'Saved to Favorites' : 'Add to Favorites'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-secondary${isCompared ? ' is-active' : ''}`}
                    onClick={() => handleCompareToggle(product)}
                    aria-pressed={isCompared}
                  >
                    <ArrowLeftRight size={17} aria-hidden="true" />
                    {isCompared ? 'Remove from compare' : 'Add to compare'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {part === 2 ? (
          <section
            className="result-panel"
            role="tabpanel"
            id="result-panel-2"
            aria-labelledby="result-tab-2"
          >
            <div className="result-section-heading">
              <div>
                <span className="eyebrow">Part 2 · Why it fits</span>
                <h1>Analysis for {product.shortName}</h1>
                <p>
                  Every point is calculated from your stored answers and the
                  illustrative profile of this bottle. Missing data never earns
                  full marks.
                </p>
              </div>
              <div
                className="score-ring"
                aria-label={`Rule-based match score ${formatScore(score)} out of 100`}
              >
                <strong>{formatScore(score)}</strong>
                <span>/100 match score</span>
              </div>
            </div>

            <div>
              <h2 className="result-subheading">Why this bottle matches</h2>
              <div className="reason-grid">
                {reasons.map((reason) => {
                  const Icon = reasonIcons[reason.icon] ?? reasonIcons.default;
                  return (
                    <article className="reason-card" key={`${reason.title}-${reason.icon}`}>
                      <span className="icon-tile" aria-hidden="true">
                        <Icon size={20} />
                      </span>
                      <h3>{reason.title}</h3>
                      <p>{reason.description}</p>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="breakdown-panel panel">
              <div className="answer-breakdown__head">
                <div>
                  <span className="eyebrow">Transparent scoring</span>
                  <h2>Budget, usage, priority and design compatibility</h2>
                </div>
              </div>
              <div className="breakdown-grid">
                {scoreBreakdown.map((component) => (
                  <article className="breakdown-card" key={component.key}>
                    <div className="breakdown-card__top">
                      <div>
                        <h3>{component.label}</h3>
                        <span>{component.weightPercent}% of total score</span>
                      </div>
                      <strong>{component.weightedScore.toFixed(1)} pts</strong>
                    </div>
                    <div
                      className="score-bar"
                      role="img"
                      aria-label={`${component.label}: ${(component.rawScore * 10).toFixed(1)} out of 10, ${statusLabels[component.status]}`}
                    >
                      <span style={{ width: `${Math.round(component.rawScore * 100)}%` }} />
                    </div>
                    <div className="breakdown-card__meta">
                      <span>{(component.rawScore * 10).toFixed(1)}/10 raw estimate</span>
                      <span className={`status-chip status-chip--${component.status}`}>
                        {statusLabels[component.status]}
                      </span>
                    </div>
                    <p className="breakdown-card__summary">{component.summary}</p>
                    {component.details.length > 0 ? (
                      <ul className="breakdown-card__details">
                        {component.details.map((detail) => (
                          <li key={detail}>{detail}</li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>

            <div className="result-two-col">
              <section className="list-panel list-panel--positive">
                <h2>Advantages</h2>
                {strengths.length > 0 ? (
                  <ul className="dot-list">
                    {strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    No requirement reached the strong-match threshold. This bottle
                    leads on the combined score rather than one standout strength.
                  </p>
                )}
              </section>
              <section className="list-panel list-panel--caution">
                <h2>Disadvantages and trade-offs</h2>
                {mismatches.length > 0 ? (
                  <ul className="dot-list">
                    {mismatches.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    No major mismatch was flagged for your selected answers.
                    Illustrative data may still differ from the real product.
                  </p>
                )}
              </section>
            </div>

            <section>
              <h2 className="result-subheading">Important specifications</h2>
              <dl className="spec-grid">
                <div>
                  <dt>Capacity</dt>
                  <dd>{product.specs.capacity}</dd>
                </div>
                <div>
                  <dt>Material</dt>
                  <dd>{product.specs.material}</dd>
                </div>
                <div>
                  <dt>Heat retention</dt>
                  <dd>{describePriority(product, 'heat')}</dd>
                </div>
                <div>
                  <dt>Cold retention</dt>
                  <dd>{describePriority(product, 'cold')}</dd>
                </div>
                <div>
                  <dt>Leak-proof design</dt>
                  <dd>{describePriority(product, 'leak')}</dd>
                </div>
                <div>
                  <dt>Durability</dt>
                  <dd>{describePriority(product, 'durability')}</dd>
                </div>
              </dl>
            </section>

            <Notice tone="warning" title="Missing or unverified information">
              <ul className="dot-list">
                {missingInfo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
                <li>{PRODUCT_DATA_NOTICE}</li>
              </ul>
            </Notice>

            <div className="answer-breakdown panel">
              <div className="answer-breakdown__head">
                <div>
                  <span className="eyebrow">Matched to your answers</span>
                  <h2>What BottleWise used</h2>
                </div>
                <Link className="text-link" to="/recommendation">
                  Edit answers
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <dl className="answer-breakdown__grid">
                <div>
                  <dt>Budget</dt>
                  <dd>{answerSummary.budget}</dd>
                </div>
                <div>
                  <dt>Use it for</dt>
                  <dd>{answerSummary.usage.join(' · ')}</dd>
                </div>
                <div>
                  <dt>Priorities</dt>
                  <dd>{answerSummary.priorities.join(' · ')}</dd>
                </div>
                <div>
                  <dt>Design</dt>
                  <dd>{answerSummary.design}</dd>
                </div>
              </dl>
            </div>

            <div className="result-next-row result-next-row--split">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPart(1)}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Back to Part 1
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPart(3)}
              >
                Continue to alternatives
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>
        ) : null}

        {part === 3 ? (
          <section
            className="result-panel"
            role="tabpanel"
            id="result-panel-3"
            aria-labelledby="result-tab-3"
          >
            <div className="result-section-heading">
              <div>
                <span className="eyebrow">Part 3 · Alternatives and next steps</span>
                <h1>Other ranked options</h1>
                <p>
                  These bottles are ranked by the same weighted rule. Compare the
                  score gap, trade-offs and missing information before deciding.
                </p>
              </div>
            </div>

            <div className="alternative-top-actions panel">
              <p>
                <strong>Top pick: {product.shortName}</strong> · {formatScore(score)}
                /100. Save it, add it to your comparison, or restart with new
                answers.
              </p>
              <div className="button-row">
                <button
                  type="button"
                  className={`btn btn-secondary btn-sm${isFavorite ? ' is-active' : ''}`}
                  aria-pressed={isFavorite}
                  onClick={() => handleFavoriteToggle(product, isFavorite)}
                >
                  <Heart
                    size={15}
                    fill={isFavorite ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  {isFavorite ? 'Top pick saved' : 'Add top pick to Favorites'}
                </button>
                <button
                  type="button"
                  className={`btn btn-secondary btn-sm${isCompared ? ' is-active' : ''}`}
                  aria-pressed={isCompared}
                  onClick={() => handleCompareToggle(product)}
                >
                  <ArrowLeftRight size={15} aria-hidden="true" />
                  {isCompared ? 'Remove top pick from compare' : 'Compare top pick'}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleRestart}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Restart Recommendation
                </button>
              </div>
            </div>

            {alternatives.length > 0 ? (
              <div className="alternative-list">
                {alternatives.map(renderAlternative)}
              </div>
            ) : (
              <Notice tone="info" title="No alternatives available">
                The illustrative catalogue currently contains only one bottle, so
                there is nothing else to rank.
              </Notice>
            )}

            <div className="result-cta-stack">
              <Link className="cta-line cta-line--primary" to={`/product/${product.id}`}>
                <span>
                  <strong>View {product.shortName} details</strong>
                  <small>Capacity, materials, pros, cons and verification status</small>
                </span>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link className="cta-line" to="/compare">
                <span>
                  <strong>Open comparison ({compareIds.length}/3)</strong>
                  <small>Review your selected bottles side by side</small>
                </span>
                <ArrowLeftRight size={20} aria-hidden="true" />
              </Link>
              <Link className="cta-line cta-line--quiet" to="/explore">
                <span>
                  <strong>Explore all bottles</strong>
                  <small>Search and filter the illustrative catalogue</small>
                </span>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>

            <Notice tone="warning" title="Illustrative guidance only">
              {PRODUCT_DATA_NOTICE} A higher score means a better fit with your
              answers in this dataset — it is not a verified performance rating.
            </Notice>

            <div className="result-next-row result-next-row--split">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPart(2)}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Back to Part 2
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPart(1)}
              >
                Back to top pick
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function describePriority(
  product: (typeof products)[number],
  priority: 'heat' | 'cold' | 'leak' | 'durability',
): string {
  const assessment = product.priorities[priority];
  if (assessment.score === null) {
    return `Not provided — ${assessment.summary}`;
  }
  return `${assessment.score}/10 illustrative · ${assessment.summary}`;
}
