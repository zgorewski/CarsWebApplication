import { Link, NavLink } from 'react-router-dom';
import { useCarsUiStore } from '../store/useCarsUiStore';

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav__link nav__link--active' : 'nav__link');

export function NavBar() {
  const favoritesCount = useCarsUiStore((s) => s.favoriteIds.length);
  const setShowOnlyFavorites = useCarsUiStore((s) => s.setShowOnlyFavorites);

  return (
    <header className="nav">
      <div className="nav__inner">
        <NavLink to="/" className="nav__brand">
          Cars Client
        </NavLink>
        <nav className="nav__links">
          <NavLink to="/" end className={linkClass}>
            Start
          </NavLink>
          <NavLink to="/cars" end className={linkClass}>
            Samochody
          </NavLink>
          <NavLink to="/cars/new" className={linkClass}>
            Dodaj samochód
          </NavLink>
          <Link
            to="/cars"
            className="nav__link"
            onClick={() => setShowOnlyFavorites(true)}
            title="Pokaż tylko ulubione"
            data-testid="nav-favorites"
          >
            ★ Ulubione<span className="nav__badge">{favoritesCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
