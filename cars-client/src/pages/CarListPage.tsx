import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CarTable } from '../components/CarTable';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import type { Car } from '../models/Car';
import { carService } from '../services/carService';
import { useIsAdmin } from '../store/useAuthStore';
import { useCarsUiStore, useFavoriteIds } from '../store/useCarsUiStore';

export function CarListPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Stan interfejsu z Zustand (współdzielony z NavBar i widokiem szczegółów)
  const searchTerm = useCarsUiStore((s) => s.searchTerm);
  const setSearchTerm = useCarsUiStore((s) => s.setSearchTerm);
  const showOnlyFavorites = useCarsUiStore((s) => s.showOnlyFavorites);
  const setShowOnlyFavorites = useCarsUiStore((s) => s.setShowOnlyFavorites);
  const favoriteIds = useFavoriteIds();
  const isAdmin = useIsAdmin();
  const removeFavorite = useCarsUiStore((s) => s.removeFavorite);
  const syncFavorites = useCarsUiStore((s) => s.syncFavorites);

  const loadCars = useCallback(() => {
    setLoading(true);
    setError(null);
    carService
      .getAll()
      .then((data) => {
        setCars(data);
        // ulubione usunięte z backendu (np. przez Swaggera/Postmana) znikają też z magazynu
        syncFavorites(data.map((c) => c.id));
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Nieznany błąd'))
      .finally(() => setLoading(false));
  }, [syncFavorites]);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  // Filtrowanie po stronie klienta na aktualnie pobranej liście
  const visibleCars = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return cars.filter((c) => {
      if (showOnlyFavorites && !favoriteIds.includes(c.id)) return false;
      return !q || `${c.brand} ${c.model}`.toLowerCase().includes(q);
    });
  }, [cars, searchTerm, showOnlyFavorites, favoriteIds]);

  const handleDelete = async (car: Car) => {
    if (!window.confirm(`Czy na pewno usunąć samochód ${car.brand} ${car.model}?`)) return;

    setDeletingId(car.id);
    try {
      await carService.remove(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
      removeFavorite(car.id);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Nie udało się usunąć samochodu.');
    } finally {
      setDeletingId(null);
    }
  };

  const filtersActive = searchTerm.trim() !== '' || showOnlyFavorites;

  return (
    <section>
      <div className="page-header">
        <h1>Samochody</h1>
        <Link to="/cars/new" className="btn">
          + Dodaj samochód
        </Link>
      </div>

      {loading && <Loading />}

      {!loading && error && (
        <ErrorMessage message={error}>
          <button type="button" className="btn btn--small" onClick={loadCars}>
            Spróbuj ponownie
          </button>
        </ErrorMessage>
      )}

      {!loading && !error && cars.length === 0 && (
        <EmptyState>
          Brak samochodów w bazie. <Link to="/cars/new">Dodaj pierwszy samochód</Link>.
        </EmptyState>
      )}

      {!loading && !error && cars.length > 0 && (
        <>
          <div className="toolbar">
            <input
              type="search"
              className="toolbar__search"
              placeholder="Szukaj po marce lub modelu…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Szukaj po marce lub modelu"
            />
            <label className="toolbar__check">
              <input
                type="checkbox"
                checked={showOnlyFavorites}
                onChange={(e) => setShowOnlyFavorites(e.target.checked)}
              />
              Tylko ulubione
            </label>
            <span className="toolbar__count">
              {visibleCars.length} z {cars.length}
            </span>
          </div>

          {visibleCars.length === 0 ? (
            <EmptyState>
              {showOnlyFavorites && favoriteIds.length === 0
                ? 'Nie masz jeszcze ulubionych samochodów – kliknij ☆ przy samochodzie.'
                : 'Brak samochodów spełniających kryteria wyszukiwania.'}
              {filtersActive && (
                <div className="feedback__actions">
                  <button
                    type="button"
                    className="btn btn--small btn--secondary"
                    onClick={() => {
                      setSearchTerm('');
                      setShowOnlyFavorites(false);
                    }}
                  >
                    Wyczyść filtry
                  </button>
                </div>
              )}
            </EmptyState>
          ) : (
            <CarTable cars={visibleCars} deletingId={deletingId} onDelete={isAdmin ? handleDelete : undefined} />
          )}
        </>
      )}
    </section>
  );
}
