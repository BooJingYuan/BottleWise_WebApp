import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  Heart,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Notice } from '../components/Notice';
import { PageHeader } from '../components/PageHeader';
import { useAppData } from '../context/appData';
import { getProductById, PRODUCT_DATA_NOTICE, products } from '../data/products';
import {
  describeAnswers,
  formatScore,
  generateRecommendations,
  hasCompleteAnswers,
} from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Product } from '../types/product';

export function ProfilePage() {
  usePageTitle('Profile');
  const {
    answers,
    favorites,
    compareIds,
    profileName,
    setProfileName,
  } = useAppData();
  const [nameDraft, setNameDraft] = useState(profileName);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const summary = useMemo(() => describeAnswers(answers), [answers]);
  const recommendation = useMemo(
    () => generateRecommendations(answers, products),
    [answers],
  );
  const hasAnyAnswer =
    answers.budget !== null ||
    answers.design !== null ||
    answers.usage.length > 0 ||
    answers.priorities.length > 0;

  const favoriteProducts = favorites
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));
  const compareProducts = compareIds
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));

  function handleSaveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileName(nameDraft);
    setSavedMessage(
      nameDraft.trim() ? 'Display name saved on this device.' : 'Display name cleared.',
    );
  }

  return (
    <div className="page">
      <div className="container">
        <PageHeader
          eyebrow="Local profile · guest mode"
          title="Profile"
          description="BottleWise works in guest mode: there is no account, sign-in, or cloud sync. Your display name, answers, favorites and comparison list stay in this browser only."
          actions={
            <Link className="btn btn-secondary btn-sm" to="/settings">
              <Settings size={16} aria-hidden="true" />
              Open Settings
            </Link>
          }
        />

        <div className="profile-grid">
          <section className="panel profile-card">
            <div className="profile-card__identity">
              <span className="profile-avatar" aria-hidden="true">
                <UserRound size={25} />
              </span>
              <div>
                <span className="eyebrow">Guest mode</span>
                <h2>{profileName || 'Guest explorer'}</h2>
                <p>No account · no sign-in · no fake authentication</p>
              </div>
            </div>

            <form className="profile-form" onSubmit={handleSaveName}>
              <label>
                Display name (optional, stored locally)
                <input
                  type="text"
                  value={nameDraft}
                  maxLength={40}
                  onChange={(event) => {
                    setNameDraft(event.target.value);
                    setSavedMessage(null);
                  }}
                  placeholder="e.g. Alex"
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Save name
              </button>
            </form>

            {savedMessage ? (
              <p className="inline-feedback" role="status">
                <CheckCircle2 size={16} aria-hidden="true" />
                {savedMessage}
              </p>
            ) : null}

            <Notice tone="info" title="Data stays in this browser">
              Answers, questionnaire progress, favorites, comparison items, display
              name and preferences are saved in localStorage. They do not sync
              between devices or browsers.
            </Notice>
          </section>

          <section className="panel profile-card" aria-labelledby="saved-recommendation-title">
            <span className="eyebrow">Saved recommendation</span>
            <h2 id="saved-recommendation-title">Your current match</h2>

            {recommendation ? (
              <div className="profile-match">
                <div
                  className={`profile-match__media profile-match__media--${recommendation.top.product.theme}`}
                >
                  <img
                    src={recommendation.top.product.image}
                    alt={recommendation.top.product.imageAlt}
                  />
                </div>
                <div className="profile-match__body">
                  <span className="pill-badge pill-badge--soft">
                    <Sparkles size={13} aria-hidden="true" />
                    {formatScore(recommendation.top.score)}/100 match
                  </span>
                  <h3>{recommendation.top.product.name}</h3>
                  <p>{recommendation.top.summary}</p>
                  <div className="button-row">
                    <Link className="btn btn-primary btn-sm" to="/result">
                      View full result
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <Link className="btn btn-secondary btn-sm" to="/recommendation">
                      Edit answers
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="profile-empty">
                <p>
                  No saved recommendation yet. Complete the four-question fit check
                  and your top match will appear here whenever you return.
                </p>
                <div className="button-row">
                  <Link className="btn btn-primary btn-sm" to="/recommendation">
                    Start AI Recommendation
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}

            <div className="stat-grid">
              <div className="stat-card">
                <Heart size={19} aria-hidden="true" />
                <strong>{favorites.length}</strong>
                <span>Favorite{favorites.length === 1 ? '' : 's'}</span>
              </div>
              <div className="stat-card">
                <ShieldCheck size={19} aria-hidden="true" />
                <strong>{compareIds.length}</strong>
                <span>In comparison</span>
              </div>
              <div className="stat-card">
                <CheckCircle2 size={19} aria-hidden="true" />
                <strong>{hasCompleteAnswers(answers) ? 'Ready' : 'Incomplete'}</strong>
                <span>Questionnaire</span>
              </div>
            </div>
          </section>
        </div>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Restore check</span>
              <h2>Saved questionnaire answers</h2>
            </div>
            {hasAnyAnswer ? (
              <Link className="text-link" to="/recommendation">
                Edit answers
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <dl className="spec-grid profile-summary-grid">
            <div>
              <dt>Budget</dt>
              <dd>{hasAnyAnswer ? summary.budget : 'Not selected yet'}</dd>
            </div>
            <div>
              <dt>Design</dt>
              <dd>{hasAnyAnswer ? summary.design : 'Not selected yet'}</dd>
            </div>
            <div>
              <dt>Usage</dt>
              <dd>
                {hasAnyAnswer && summary.usage.length > 0
                  ? summary.usage.join(' · ')
                  : 'Not selected yet'}
              </dd>
            </div>
            <div>
              <dt>Priorities</dt>
              <dd>
                {hasAnyAnswer && summary.priorities.length > 0
                  ? summary.priorities.join(' · ')
                  : 'Not selected yet'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Saved locally</span>
              <h2>Favorites overview</h2>
            </div>
            <Link className="text-link" to="/settings">
              Manage favorites in Settings
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {favoriteProducts.length === 0 ? (
            <div className="panel overview-empty">
              <span className="icon-tile" aria-hidden="true">
                <Heart size={20} />
              </span>
              <div>
                <h3>No favorite bottles yet</h3>
                <p>
                  Tap the heart on any bottle card, product page or recommendation
                  to keep it here.
                </p>
                <Link className="btn btn-secondary btn-sm" to="/explore">
                  <Compass size={15} aria-hidden="true" />
                  Explore Products
                </Link>
              </div>
            </div>
          ) : (
            <div className="overview-grid">
              {favoriteProducts.map((product) => (
                <article className="overview-card panel" key={product.id}>
                  <div className={`overview-card__media overview-card__media--${product.theme}`}>
                    <img src={product.image} alt={product.imageAlt} />
                  </div>
                  <div className="overview-card__body">
                    <span className="eyebrow">{product.brand}</span>
                    <h3>{product.shortName}</h3>
                    <p>{product.priceLabel} · illustrative</p>
                    <div className="button-row">
                      <Link className="btn btn-secondary btn-sm" to={`/product/${product.id}`}>
                        View
                      </Link>
                      <Link className="btn btn-secondary btn-sm" to="/favorites">
                        <Heart size={14} aria-hidden="true" />
                        Open Favorites
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Side by side</span>
              <h2>Comparison overview</h2>
            </div>
            <Link className="text-link" to="/settings">
              Manage comparison in Settings
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {compareProducts.length === 0 ? (
            <div className="panel overview-empty">
              <span className="icon-tile" aria-hidden="true">
                <ArrowLeftRight size={20} />
              </span>
              <div>
                <h3>Nothing in your comparison list</h3>
                <p>
                  Add two or three bottles from Explore or a product page to compare
                  them side by side.
                </p>
                <Link className="btn btn-secondary btn-sm" to="/compare">
                  <ArrowLeftRight size={15} aria-hidden="true" />
                  Open Compare
                </Link>
              </div>
            </div>
          ) : (
            <div className="panel overview-list">
              {compareProducts.map((product) => (
                <div className="overview-list__row" key={product.id}>
                  <div className={`overview-list__thumb overview-list__thumb--${product.theme}`}>
                    <img src={product.image} alt="" />
                  </div>
                  <div>
                    <strong>{product.shortName}</strong>
                    <span>{product.priceLabel} · illustrative</span>
                  </div>
                  <Link className="text-link" to={`/product/${product.id}`}>
                    View
                  </Link>
                </div>
              ))}
              <div className="button-row">
                <Link className="btn btn-primary btn-sm" to="/compare">
                  <ArrowLeftRight size={15} aria-hidden="true" />
                  Open comparison ({compareProducts.length}/3)
                </Link>
              </div>
            </div>
          )}
        </section>

        <p className="fine-print">
          <Database size={14} aria-hidden="true" />
          {PRODUCT_DATA_NOTICE}
        </p>
      </div>
    </div>
  );
}
