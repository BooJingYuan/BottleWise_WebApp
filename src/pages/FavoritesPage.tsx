import { useState } from 'react';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { Notice } from '../components/Notice';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';
import { useAppData } from '../context/appData';
import { getProductById } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Product } from '../types/product';

export function FavoritesPage() {
  usePageTitle('Favorites');
  const { favorites, toggleFavorite } = useAppData();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const favoriteProducts = favorites
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <div className="page">
      <div className="container">
        {statusMessage ? (
          <p className="inline-feedback" role="status">
            {statusMessage}
          </p>
        ) : null}
        <PageHeader
          eyebrow="Your shortlist"
          title="Favorites"
          description="Bottles you have saved on this device. Favorites persist in this browser using localStorage."
          actions={
            <span className="count-pill">
              <Heart size={15} aria-hidden="true" />
              {favoriteProducts.length} saved
            </span>
          }
        />

        {favoriteProducts.length === 0 ? (
          <EmptyState
            icon={<Heart size={28} />}
            title="No saved bottles yet"
            description="Tap the heart on a bottle card or product page to keep it here for later. Saved bottles stay on this device after refreshing."
            action={
              <div className="button-row button-row--center">
                <Link className="btn btn-primary" to="/explore">
                  Explore bottles
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link className="btn btn-secondary" to="/recommendation">
                  <Sparkles size={17} aria-hidden="true" />
                  Find my bottle
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className="favorites-toolbar">
              <span className="eyebrow">
                {favoriteProducts.length === 1
                  ? '1 saved bottle'
                  : `${favoriteProducts.length} saved bottles`}
              </span>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  const confirmed = window.confirm(
                    'Remove all saved bottles from Favorites? This does not affect your answers or comparison.',
                  );
                  if (!confirmed) return;
                  favoriteProducts.forEach((product) => toggleFavorite(product.id));
                  setStatusMessage('All favorites cleared from this device.');
                }}
              >
                Clear favorites
              </button>
            </div>

            <div className="product-grid">
              {favoriteProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <Notice tone="info" title="Saved locally">
              Favorites are stored only in this browser. Clearing browser storage
              or resetting local data from Settings removes them.
            </Notice>
          </>
        )}
      </div>
    </div>
  );
}
