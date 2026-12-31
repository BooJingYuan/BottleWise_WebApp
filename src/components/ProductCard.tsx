import { useState } from 'react';
import { ArrowLeftRight, ArrowRight, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/appData';
import { CATEGORY_LABELS } from '../data/products';
import { formatScore } from '../features/recommendation/engine';
import type { Product } from '../types/product';

interface ProductCardProps {
  product: Product;
  showCompare?: boolean;
  /** When provided, shows the rule-based match score against saved answers. */
  score?: number | null;
}

export function ProductCard({ product, showCompare = true, score }: ProductCardProps) {
  const { favorites, toggleFavorite, compareIds, toggleCompare } = useAppData();
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const isFavorite = favorites.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  function handleCompare() {
    const wasAdded = toggleCompare(product.id);
    if (!wasAdded && !isCompared) {
      setCompareNotice('Compare list is full (3 max). Remove one first.');
      return;
    }
    setCompareNotice(null);
  }

  return (
    <article className={`product-card product-card--${product.theme}`}>
      <div className="product-card__media">
        <Link
          to={`/product/${product.id}`}
          className="product-card__image-link"
          aria-label={`View ${product.name}`}
        >
          <img src={product.image} alt={product.imageAlt} loading="lazy" />
        </Link>
        <button
          type="button"
          className={`round-action product-card__heart${isFavorite ? ' is-active' : ''}`}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from favorites`
              : `Save ${product.name} to favorites`
          }
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart
            size={18}
            fill={isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
        {product.badge ? (
          <span className="pill-badge product-card__badge">{product.badge}</span>
        ) : null}
        {typeof score === 'number' ? (
          <span className="pill-badge product-card__score">
            <Sparkles size={12} aria-hidden="true" />
            {formatScore(score)}/100 match
          </span>
        ) : null}
      </div>

      <div className="product-card__body">
        <span className="product-card__eyebrow">
          {product.brand} · {CATEGORY_LABELS[product.category]} · {product.capacityMl} ml
        </span>
        <h3>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__tagline">{product.tagline}</p>

        <div className="product-card__price-row">
          <div>
            <strong>{product.priceLabel}</strong>
            <span className="product-card__illustrative">Illustrative price · unverified</span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="text-link product-card__view"
            aria-label={`View details for ${product.name}`}
          >
            View
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {showCompare ? (
          <button
            type="button"
            className={`compare-toggle${isCompared ? ' is-active' : ''}`}
            aria-pressed={isCompared}
            onClick={handleCompare}
          >
            <ArrowLeftRight size={15} aria-hidden="true" />
            {isCompared ? 'In comparison' : 'Add to compare'}
          </button>
        ) : null}
        {compareNotice ? (
          <p className="product-card__notice" role="status">
            {compareNotice}
          </p>
        ) : null}
      </div>
    </article>
  );
}
