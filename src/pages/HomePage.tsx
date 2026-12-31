import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Compass,
  Heart,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { PRODUCT_DATA_NOTICE, products } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

const featureCards = [
  {
    icon: Sparkles,
    title: '4-question fit check',
    description:
      'Tell BottleWise your budget, preferred bottle style, how you will use it and what matters most — in under a minute.',
  },
  {
    icon: Compass,
    title: 'Explore and compare',
    description:
      'Search and filter the illustrative catalogue by category, design, budget, price range and match score, then compare up to three bottles.',
  },
  {
    icon: Heart,
    title: 'Keep your shortlist',
    description:
      'Favorites, comparison choices, answers and progress are saved in this browser so your shortlist survives a refresh.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Answer four quick questions',
    description:
      'Choose a budget, a bottle design family, how you will use the bottle and which priorities matter most.',
  },
  {
    number: '02',
    title: 'Review your match',
    description:
      'See a transparent, rule-based top recommendation with its score breakdown, matching strengths, limitations and missing data.',
  },
  {
    number: '03',
    title: 'Compare before you decide',
    description:
      'Inspect product details, check ranked alternatives, compare up to three options and save favorites locally.',
  },
];

const quickLinks = [
  {
    to: '/explore',
    label: 'Explore Products',
    description: 'Search, filter and sort the catalogue',
    icon: Compass,
  },
  {
    to: '/compare',
    label: 'Compare',
    description: 'Line up two or three bottles side by side',
    icon: ArrowLeftRight,
  },
  {
    to: '/favorites',
    label: 'Favorites',
    description: 'Revisit the bottles you saved',
    icon: Heart,
  },
  {
    to: '/profile',
    label: 'Profile',
    description: 'Guest profile and saved recommendation',
    icon: UserRound,
  },
  {
    to: '/settings',
    label: 'Settings',
    description: 'Manage local data and preferences',
    icon: Settings,
  },
];

export function HomePage() {
  usePageTitle('Home');
  const heroProduct = products[0];

  return (
    <div className="page home-page">
      <section className="container">
        <div className="hero-card">
          <div className="hero-card__content">
            <span className="eyebrow">Local-first bottle finder MVP</span>
            <h1>Sip smarter, stay hydrated.</h1>
            <p className="hero-card__lead">
              Find a bottle that fits your budget, your routine and what matters
              most to you — with a transparent, rule-based recommendation and an
              illustrative catalogue you can explore and compare.
            </p>
            <div className="hero-card__actions">
              <Link className="btn btn-primary btn-lg" to="/recommendation">
                Start AI Recommendation
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-lg" to="/explore">
                Explore Products
              </Link>
            </div>
            <div className="hero-card__trust">
              <span>
                <ShieldCheck size={16} aria-hidden="true" />
                Rule-based &amp; transparent
              </span>
              <span>
                <CheckCircle2 size={16} aria-hidden="true" />
                Saved on this device
              </span>
              <span>
                <CheckCircle2 size={16} aria-hidden="true" />
                RM pricing labels
              </span>
            </div>
          </div>

          <div className="hero-card__visual" aria-label="TYESO bottle illustration">
            <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
            <div className="hero-arch" aria-hidden="true" />
            <img src={heroProduct.image} alt={heroProduct.imageAlt} />
            <span className="hero-float hero-float--top">
              {heroProduct.shortName} · illustrative
            </span>
            <span className="hero-float hero-float--bottom">
              {heroProduct.priceLabel}*
            </span>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="feature-grid">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <article className="feature-card" key={feature.title}>
                <span className="icon-tile" aria-hidden="true">
                  <Icon size={21} />
                </span>
                <h2>{feature.title}</h2>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Start here</span>
            <h2>Everything in BottleWise</h2>
            <p>
              Jump straight to any part of the app. Every page works without an
              account and keeps your data on this device.
            </p>
          </div>
          <Link className="text-link" to="/recommendation">
            Start AI Recommendation
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="quick-link-grid">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link className="quick-link-card" to={link.to} key={link.to}>
                <span className="icon-tile" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>{link.label}</strong>
                  <small>{link.description}</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Illustrative collection</span>
            <h2>Featured products</h2>
            <p>
              Four illustrative TYESO bottles with different capacities and design
              characters. Prices, capacities and scores are unverified starter data.
            </p>
          </div>
          <Link className="text-link" to="/explore">
            Explore Products
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <p className="fine-print">{PRODUCT_DATA_NOTICE}</p>
      </section>

      <section className="container section">
        <div className="steps-panel">
          <div className="steps-panel__intro">
            <span className="eyebrow">How it works</span>
            <h2>From quick answers to a clearer shortlist</h2>
            <p>
              The recommendation engine is transparent and rule-based: budget 30%,
              usage 25%, priorities 35% and design 10%. It is a helpful starting
              point, not a guarantee of real-world performance.
            </p>
            <Link className="btn btn-secondary" to="/recommendation">
              Start AI Recommendation
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ol className="steps-list">
            {steps.map((step) => (
              <li key={step.number}>
                <span className="steps-list__number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
