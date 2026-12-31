import { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Heart,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Notice } from '../components/Notice';
import { PageHeader } from '../components/PageHeader';
import { useAppData } from '../context/appData';
import { getProductById, PRODUCT_DATA_NOTICE, products } from '../data/products';
import { describeAnswers } from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import { STORAGE_KEYS, STORAGE_SCHEMA_VERSION } from '../services/storage';
import type { Product } from '../types/product';

export function SettingsPage() {
  usePageTitle('Settings');
  const {
    answers,
    resetQuestionnaire,
    questionnaireStep,
    settings,
    updateSettings,
    favorites,
    toggleFavorite,
    clearFavorites,
    compareIds,
    removeFromCompare,
    clearCompare,
    resetAllData,
  } = useAppData();
  const [message, setMessage] = useState<string | null>(null);

  const hasAnyAnswer =
    answers.budget !== null ||
    answers.design !== null ||
    answers.usage.length > 0 ||
    answers.priorities.length > 0;
  const answeredCount = [
    answers.budget !== null,
    answers.design !== null,
    answers.usage.length > 0,
    answers.priorities.length > 0,
  ].filter(Boolean).length;
  const allComplete = answeredCount === 4;

  const favoriteProducts = favorites
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));
  const compareProducts = compareIds
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));

  function handleResetQuestionnaire() {
    const confirmed = window.confirm(
      'Reset all questionnaire answers and progress? Favorites, comparison items and preferences are kept.',
    );
    if (!confirmed) return;
    resetQuestionnaire();
    setMessage('Questionnaire answers and progress were reset.');
  }

  function handleClearFavorites() {
    const confirmed = window.confirm(
      'Remove all bottles from Favorites? This cannot be undone.',
    );
    if (!confirmed) return;
    clearFavorites();
    setMessage('All favorites were cleared.');
  }

  function handleClearCompare() {
    const confirmed = window.confirm(
      'Remove all bottles from your comparison list? This cannot be undone.',
    );
    if (!confirmed) return;
    clearCompare();
    setMessage('Comparison list cleared.');
  }

  function handleResetAll() {
    const confirmed = window.confirm(
      'Reset all BottleWise data on this device? This clears answers, progress, favorites, comparison items, display name and preferences. Other apps and sites are not affected.',
    );
    if (!confirmed) return;
    resetAllData();
    setMessage('All local BottleWise data was reset to defaults.');
  }

  const appInfo = [
    ['Application', 'BottleWise Web App (MVP)'],
    ['Version', '1.0.0 MVP'],
    ['Storage', `Browser localStorage only (schema v${STORAGE_SCHEMA_VERSION})`],
    ['Recommendation', 'Rule-based, calculated on this device'],
    ['External AI API', 'Not used'],
    ['Catalogue', `${products.length} illustrative TYESO bottles`],
    ['Data verification', 'Illustrative / unverified'],
  ] as const;

  return (
    <div className="page settings-page">
      <div className="container">
        <PageHeader
          eyebrow="Preferences & local data"
          title="Settings"
          description="Control display preferences and every piece of BottleWise data saved in this browser. Actions only affect BottleWise-owned localStorage keys."
        />

        {message ? (
          <p className="inline-feedback settings-feedback" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            {message}
          </p>
        ) : null}

        <div className="settings-grid">
          <section className="panel settings-panel" aria-labelledby="preferences-title">
            <span className="eyebrow">Accessibility</span>
            <h2 id="preferences-title">App preferences</h2>
            <p className="settings-panel__lead">
              Preferences apply immediately and are saved on this device.
            </p>

            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(event) =>
                  updateSettings({ reduceMotion: event.target.checked })
                }
              />
              <span>
                <strong>Reduce motion</strong>
                <small>Turn off page animations and transition effects.</small>
              </span>
            </label>

            <label className="setting-toggle">
              <input
                type="checkbox"
                checked={settings.largeText}
                onChange={(event) =>
                  updateSettings({ largeText: event.target.checked })
                }
              />
              <span>
                <strong>Larger text</strong>
                <small>Increase the base text size for easier reading.</small>
              </span>
            </label>
          </section>

          <section className="panel settings-panel" aria-labelledby="questionnaire-settings-title">
            <span className="eyebrow">Fit check</span>
            <h2 id="questionnaire-settings-title">Questionnaire data</h2>
            <p className="settings-panel__lead">
              {answeredCount} of 4 questions answered · saved at question{' '}
              {Math.min(questionnaireStep + 1, 4)} of 4.
            </p>

            {hasAnyAnswer ? (
              <dl className="settings-summary">
                <div>
                  <dt>Budget</dt>
                  <dd>{describeAnswers(answers).budget}</dd>
                </div>
                <div>
                  <dt>Design</dt>
                  <dd>{describeAnswers(answers).design}</dd>
                </div>
                <div>
                  <dt>Usage</dt>
                  <dd>{describeAnswers(answers).usage.join(' · ')}</dd>
                </div>
                <div>
                  <dt>Priorities</dt>
                  <dd>{describeAnswers(answers).priorities.join(' · ')}</dd>
                </div>
              </dl>
            ) : (
              <p className="settings-empty">No questionnaire answers saved yet.</p>
            )}

            <div className="button-row">
              <Link className="btn btn-secondary btn-sm" to="/recommendation">
                {hasAnyAnswer ? 'Continue questionnaire' : 'Start questionnaire'}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {allComplete ? (
                <Link className="btn btn-secondary btn-sm" to="/result">
                  View result
                </Link>
              ) : null}
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleResetQuestionnaire}
                disabled={!hasAnyAnswer}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset questionnaire
              </button>
            </div>
          </section>

          <section className="panel settings-panel" aria-labelledby="favorites-settings-title">
            <span className="eyebrow">Shortlist</span>
            <h2 id="favorites-settings-title">
              Favorites ({favoriteProducts.length})
            </h2>
            <p className="settings-panel__lead">
              Manage the bottles you have saved on this device.
            </p>

            {favoriteProducts.length === 0 ? (
              <p className="settings-empty">No favorite bottles saved.</p>
            ) : (
              <ul className="settings-item-list">
                {favoriteProducts.map((product) => (
                  <li key={product.id}>
                    <div className={`settings-item__thumb settings-item__thumb--${product.theme}`}>
                      <img src={product.image} alt="" />
                    </div>
                    <div className="settings-item__copy">
                      <strong>{product.shortName}</strong>
                      <span>{product.priceLabel} · illustrative</span>
                    </div>
                    <Link className="text-link settings-item__link" to={`/product/${product.id}`}>
                      View
                    </Link>
                    <button
                      type="button"
                      className="icon-button icon-button--small"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label={`Remove ${product.name} from favorites`}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="button-row">
              <Link className="btn btn-secondary btn-sm" to="/favorites">
                <Heart size={15} aria-hidden="true" />
                Open Favorites
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleClearFavorites}
                disabled={favoriteProducts.length === 0}
              >
                <Trash2 size={15} aria-hidden="true" />
                Clear favorites
              </button>
            </div>
          </section>

          <section className="panel settings-panel" aria-labelledby="compare-settings-title">
            <span className="eyebrow">Side by side</span>
            <h2 id="compare-settings-title">
              Comparison list ({compareProducts.length}/3)
            </h2>
            <p className="settings-panel__lead">
              Remove individual bottles or clear the whole comparison list.
            </p>

            {compareProducts.length === 0 ? (
              <p className="settings-empty">No bottles in your comparison list.</p>
            ) : (
              <ul className="settings-item-list">
                {compareProducts.map((product) => (
                  <li key={product.id}>
                    <div className={`settings-item__thumb settings-item__thumb--${product.theme}`}>
                      <img src={product.image} alt="" />
                    </div>
                    <div className="settings-item__copy">
                      <strong>{product.shortName}</strong>
                      <span>{product.priceLabel} · illustrative</span>
                    </div>
                    <Link className="text-link settings-item__link" to={`/product/${product.id}`}>
                      View
                    </Link>
                    <button
                      type="button"
                      className="icon-button icon-button--small"
                      onClick={() => removeFromCompare(product.id)}
                      aria-label={`Remove ${product.name} from comparison`}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="button-row">
              <Link className="btn btn-secondary btn-sm" to="/compare">
                <ArrowLeftRight size={15} aria-hidden="true" />
                Open Compare
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleClearCompare}
                disabled={compareProducts.length === 0}
              >
                <Trash2 size={15} aria-hidden="true" />
                Clear comparison
              </button>
            </div>
          </section>

          <section className="panel settings-panel settings-panel--wide" aria-labelledby="app-info-title">
            <span className="eyebrow">About</span>
            <h2 id="app-info-title">Application information</h2>
            <dl className="spec-grid settings-info-grid">
              {appInfo.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <h3 className="settings-subheading">BottleWise localStorage keys</h3>
            <ul className="settings-key-list">
              {Object.entries(STORAGE_KEYS).map(([name, key]) => (
                <li key={key}>
                  <code>{key}</code>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
            <p className="fine-print">
              <ShieldCheck size={14} aria-hidden="true" />
              {PRODUCT_DATA_NOTICE}
            </p>
          </section>
        </div>

        <section className="section danger-zone" aria-labelledby="reset-all-title">
          <div>
            <span className="eyebrow">Danger zone</span>
            <h2 id="reset-all-title">Reset all local BottleWise data</h2>
            <p>
              Clears questionnaire answers and progress, favorites, comparison
              items, display name and preferences from this browser. No other
              website or app data is touched.
            </p>
          </div>
          <button className="btn btn-danger" type="button" onClick={handleResetAll}>
            <RotateCcw size={16} aria-hidden="true" />
            Reset all local data
          </button>
        </section>

        <Notice tone="info" title="Local-first by design">
          BottleWise has no server account and makes no external AI calls. All
          personalisation is stored in your browser and calculated locally.
        </Notice>
      </div>
    </div>
  );
}
