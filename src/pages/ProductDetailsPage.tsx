import { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Heart,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { ProductCard } from '../components/ProductCard';
import { useAppData } from '../context/appData';
import {
  CATEGORY_LABELS,
  PRODUCT_DATA_NOTICE,
  getProductById,
  products,
} from '../data/products';
import { DESIGN_LABELS } from '../data/questionnaire';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Priority, Product } from '../types/product';

const verificationLabels: Record<'price' | 'specs' | 'performance', string> = {
  price: 'Price',
  specs: 'Specifications',
  performance: 'Performance scores',
};

function formatPriorityAssessment(product: Product, priority: Priority): string {
  const assessment = product.priorities[priority];
  if (assessment.score === null) {
    return `Not provided — ${assessment.summary}`;
  }
  return `${assessment.score}/10 illustrative — ${assessment.summary}`;
}

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const product = getProductById(id);
  usePageTitle(product?.name ?? 'Product not found');

  const { favorites, toggleFavorite, compareIds, toggleCompare } = useAppData();
  // State is keyed by product id so navigating between related products resets
  // the gallery and feedback during render (no effect needed).
  const [galleryState, setGalleryState] = useState<{
    productId: string | undefined;
    index: number;
  }>({ productId: id, index: 0 });
  const [compareState, setCompareState] = useState<{
    productId: string | undefined;
    message: string;
  } | null>(null);

  if (!product) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <EmptyState
            icon={<Sparkles size={27} />}
            title="That bottle is not in the catalogue"
            description="The product link may be out of date. Explore the current illustrative bottles instead."
            action={
              <Link className="btn btn-primary" to="/explore">
                Back to Explore
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const activeImage = galleryState.productId === id ? galleryState.index : 0;
  const compareMessage =
    compareState && compareState.productId === id ? compareState.message : null;
  const isFavorite = favorites.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const gallery =
    product.gallery.length > 0
      ? product.gallery
      : [{ src: product.image, alt: product.imageAlt }];
  const currentImage = gallery[activeImage] ?? gallery[0];
  const relatedProducts = [
    ...products.filter((item) => item.id !== product.id && item.category === product.category),
    ...products.filter((item) => item.id !== product.id && item.category !== product.category),
  ].slice(0, 3);

  function handleCompare() {
    if (!product) return;

    if (isCompared) {
      toggleCompare(product.id);
      setCompareState({ productId: id, message: 'Removed from your comparison list.' });
      return;
    }
    if (compareIds.length >= 3) {
      setCompareState({
        productId: id,
        message:
          'Your comparison already has three bottles. Remove one before adding another.',
      });
      return;
    }
    toggleCompare(product.id);
    setCompareState({ productId: id, message: 'Added to your comparison list.' });
  }

  return (
    <div className="page product-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/explore">Explore</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.shortName}</span>
        </nav>

        <div className="product-detail-grid">
          <div className="product-detail-gallery">
            <div className={`product-detail-media product-detail-media--${product.theme}`}>
              <div className="product-detail-media__halo" aria-hidden="true" />
              <img src={currentImage.src} alt={currentImage.alt} />
              <span className="pill-badge product-detail-media__badge">
                {product.priceLabel} · illustrative
              </span>
            </div>

            {gallery.length > 1 ? (
              <div className="gallery-thumbs" role="group" aria-label="Product images">
                {gallery.map((image, index) => (
                  <button
                    key={image.src}
                    type="button"
                    className={`gallery-thumb${index === activeImage ? ' is-active' : ''}`}
                    aria-label={`Show image ${index + 1} of ${gallery.length} for ${product.shortName}`}
                    aria-pressed={index === activeImage}
                    onClick={() => setGalleryState({ productId: id, index })}
                  >
                    <img src={image.src} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="product-detail-copy">
            <span className="eyebrow">
              {product.brand} · {CATEGORY_LABELS[product.category]} ·{' '}
              {DESIGN_LABELS[product.designCategory]}
            </span>
            <h1>{product.name}</h1>
            <p className="product-detail-tagline">{product.tagline}</p>

            <div className="verification-row" aria-label="Data verification status">
              {(Object.keys(verificationLabels) as Array<keyof typeof verificationLabels>).map(
                (key) => (
                  <span className="status-chip status-chip--missing" key={key}>
                    {verificationLabels[key]}: {product.verification[key]} / unverified
                  </span>
                ),
              )}
            </div>

            <div className="product-detail-price">
              <strong>{product.priceLabel}</strong>
              <span>Estimated price · illustrative data, not a live retail quote</span>
            </div>

            <p className="product-detail-description">{product.description}</p>

            <ul className="check-list">
              <li>
                <Check size={16} aria-hidden="true" />
                {product.capacityMl} ml illustrative capacity
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                {product.specs.lid}
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                {product.specs.insulation}
              </li>
            </ul>

            <div className="button-row product-detail-actions">
              <button
                type="button"
                className={`btn btn-primary${isFavorite ? ' is-active' : ''}`}
                onClick={() => toggleFavorite(product.id)}
                aria-pressed={isFavorite}
              >
                <Heart
                  size={17}
                  fill={isFavorite ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                {isFavorite ? 'Saved to Favorites — remove' : 'Add to Favorites'}
              </button>
              <button
                type="button"
                className={`btn btn-secondary${isCompared ? ' is-active' : ''}`}
                onClick={handleCompare}
                aria-pressed={isCompared}
              >
                <ArrowLeftRight size={17} aria-hidden="true" />
                {isCompared ? 'Remove from comparison' : 'Add to comparison'}
              </button>
              <Link className="btn btn-secondary" to="/explore">
                <ArrowLeft size={17} aria-hidden="true" />
                Back to Explore
              </Link>
            </div>

            {compareMessage ? (
              <p className="inline-feedback" role="status">
                {compareMessage}{' '}
                {isCompared ? (
                  <Link className="text-link" to="/compare">
                    Open comparison <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ) : null}
              </p>
            ) : null}

            {isCompared && !compareMessage ? (
              <p className="inline-feedback">
                In your comparison list ({compareIds.length}/3).{' '}
                <Link className="text-link" to="/compare">
                  Open comparison <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </p>
            ) : null}

            <Notice tone="warning" title="Illustrative, unverified data">
              {PRODUCT_DATA_NOTICE}
            </Notice>
          </div>
        </div>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">At a glance</span>
              <h2>Specifications</h2>
              <p>
                Every value below is a starter illustrative estimate. Items marked
                &ldquo;Not provided&rdquo; have no data and are never scored as a
                perfect match.
              </p>
            </div>
          </div>
          <dl className="spec-grid">
            {(
              [
                ['Capacity', product.specs.capacity],
                ['Material', product.specs.material],
                ['Insulation', product.specs.insulation],
                ['Lid', product.specs.lid],
                ['Weight', product.specs.weight],
                ['Best for', product.specs.bestFor],
                ['Heat retention', formatPriorityAssessment(product, 'heat')],
                ['Cold retention', formatPriorityAssessment(product, 'cold')],
                ['Leak-proof design', formatPriorityAssessment(product, 'leak')],
                ['Durability', formatPriorityAssessment(product, 'durability')],
                ['Material quality', formatPriorityAssessment(product, 'material')],
                ['Appearance and design', formatPriorityAssessment(product, 'appearance')],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="fine-print">
            <ShieldCheck size={14} aria-hidden="true" />
            Verification status: price {product.verification.price}, specifications{' '}
            {product.verification.specs}, performance scores{' '}
            {product.verification.performance}. Confirm all details with the seller
            before buying.
          </p>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Balanced view</span>
              <h2>Pros and cons</h2>
            </div>
          </div>
          <div className="result-two-col">
            <section className="list-panel list-panel--positive" aria-labelledby="pros-title">
              <h2 id="pros-title">Pros</h2>
              <ul className="icon-list">
                {product.pros.map((item) => (
                  <li key={item}>
                    <Check size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="list-panel list-panel--caution" aria-labelledby="cons-title">
              <h2 id="cons-title">Cons</h2>
              <ul className="icon-list icon-list--caution">
                {product.cons.map((item) => (
                  <li key={item}>
                    <X size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>

        <div className="detail-links">
          <Link className="text-link" to="/result">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to recommendation
          </Link>
          <Link className="text-link" to="/compare">
            Open comparison
            <ArrowLeftRight size={16} aria-hidden="true" />
          </Link>
          <Link className="text-link" to="/explore">
            Back to Explore
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Keep comparing</span>
              <h2>Other bottles to consider</h2>
            </div>
          </div>
          <div className="product-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
