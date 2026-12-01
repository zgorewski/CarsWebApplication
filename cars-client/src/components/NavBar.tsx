import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ADMIN_ROLE } from '../models/User';
import { useAuthStore } from '../store/useAuthStore';
import { useCarsUiStore, useFavoriteIds } from '../store/useCarsUiStore';

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav__link nav__link--active' : 'nav__link');

export function NavBar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const favoritesCount = useFavoriteIds().length;
  const setShowOnlyFavorites = useCarsUiStore((s) => s.setShowOnlyFavorites);
  const resetFilters = useCarsUiStore((s) => s.resetFilters);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    resetFilters();
    navigate('/login');
  };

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

          {user ? (
            <>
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
              <span className="nav__user" data-testid="nav-user" title={user.email}>
                {user.displayName}
                {user.roles.includes(ADMIN_ROLE) && <span className="nav__role">Admin</span>}
              </span>
              <button type="button" className="nav__link nav__logout" onClick={handleLogout}>
                Wyloguj
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Zaloguj
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Zarejestruj
              </NavLink>
            </>
          )}

          {import.meta.env.DEV && (
            <NavLink to="/dev/mailbox" className={linkClass} title="Skrzynka deweloperska (e-maile bez SMTP)">
              ✉
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
