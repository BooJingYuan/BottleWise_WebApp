import {
  ArrowLeftRight,
  Compass,
  Heart,
  House,
  Settings,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Brand } from './Brand';

const navItems = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/compare', label: 'Compare', icon: ArrowLeftRight },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Brand />

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `desktop-nav__link${isActive ? ' is-active' : ''}`
                  }
                >
                  <Icon size={17} strokeWidth={2.1} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <NavLink className="btn btn-primary btn-sm header-cta" to="/recommendation">
            <Sparkles size={16} aria-hidden="true" />
            Find my bottle
          </NavLink>
        </div>
      </header>

      <main id="main-content" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>BottleWise · local-first bottle finder MVP</span>
          <span>
            Product data is illustrative and unverified. Always verify price and
            specifications before buying.
          </span>
        </div>
      </footer>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `mobile-nav__link${isActive ? ' is-active' : ''}`
              }
            >
              <Icon size={20} strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
