import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <section className="hero">
      <h1>Cars Client</h1>
      <p className="lead">
        Aplikacja React + TypeScript do zarządzania samochodami. Dane pobiera z backendu <code>Cars.API</code>{' '}
        (ASP.NET Core) przez Axios, a ulubione samochody i filtry przechowuje w magazynie Zustand.
      </p>
      <div className="hero__actions">
        <Link to="/cars" className="btn">
          Przeglądaj samochody
        </Link>
        <Link to="/cars/new" className="btn btn--secondary">
          Dodaj samochód
        </Link>
      </div>
    </section>
  );
}
