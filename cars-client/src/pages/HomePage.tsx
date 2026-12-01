import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export function HomePage() {
  const user = useAuthStore((s) => s.user);

  return (
    <section className="hero">
      <h1>Cars Client</h1>
      <p className="lead">
        Aplikacja React + TypeScript do zarządzania samochodami. Dane pobiera z backendu <code>Cars.API</code>{' '}
        (ASP.NET Core) przez Axios. Dostęp do samochodów wymaga zalogowania (JWT), a usuwanie – roli Admin.
      </p>
      {user ? (
        <>
          <p>
            Zalogowano jako <strong>{user.displayName}</strong> ({user.email}) · role: {user.roles.join(', ')}
          </p>
          <div className="hero__actions">
            <Link to="/cars" className="btn">
              Przeglądaj samochody
            </Link>
            <Link to="/cars/new" className="btn btn--secondary">
              Dodaj samochód
            </Link>
          </div>
        </>
      ) : (
        <div className="hero__actions">
          <Link to="/login" className="btn">
            Zaloguj się
          </Link>
          <Link to="/register" className="btn btn--secondary">
            Załóż konto
          </Link>
        </div>
      )}
    </section>
  );
}
