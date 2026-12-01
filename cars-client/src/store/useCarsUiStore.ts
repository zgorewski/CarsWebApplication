import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useAuthStore } from './useAuthStore';

const NO_FAVORITES: string[] = [];

interface CarsUiState {
  searchTerm: string;
  showOnlyFavorites: boolean;
  /** Ulubione osobno dla każdego użytkownika: { [userId]: [carId, ...] } */
  favoritesByUser: Record<string, string[]>;

  setSearchTerm: (term: string) => void;
  setShowOnlyFavorites: (value: boolean) => void;
  toggleFavorite: (carId: string) => void;
  /** Samochód usunięty z backendu → znika z ulubionych wszystkich użytkowników. */
  removeFavorite: (carId: string) => void;
  /** Usuwa z ulubionych bieżącego użytkownika identyfikatory, których nie ma już w backendzie. */
  syncFavorites: (existingIds: string[]) => void;
  resetFilters: () => void;
}

const currentUserId = () => useAuthStore.getState().user?.id;

/**
 * Globalny stan interfejsu (Zustand). W localStorage ("cars-ui") zapisywane są tylko ulubione,
 * pogrupowane po id użytkownika – po zmianie konta licznik i gwiazdki odpowiadają zalogowanej osobie.
 */
export const useCarsUiStore = create<CarsUiState>()(
  persist(
    (set) => ({
      searchTerm: '',
      showOnlyFavorites: false,
      favoritesByUser: {},

      setSearchTerm: (term) => set({ searchTerm: term }),
      setShowOnlyFavorites: (value) => set({ showOnlyFavorites: value }),

      toggleFavorite: (carId) =>
        set((state) => {
          const userId = currentUserId();
          if (!userId) return state;
          const current = state.favoritesByUser[userId] ?? [];
          const next = current.includes(carId) ? current.filter((id) => id !== carId) : [...current, carId];
          return { favoritesByUser: { ...state.favoritesByUser, [userId]: next } };
        }),

      removeFavorite: (carId) =>
        set((state) => ({
          favoritesByUser: Object.fromEntries(
            Object.entries(state.favoritesByUser).map(([userId, ids]) => [userId, ids.filter((id) => id !== carId)]),
          ),
        })),

      syncFavorites: (existingIds) =>
        set((state) => {
          const userId = currentUserId();
          const current = userId ? state.favoritesByUser[userId] : undefined;
          if (!userId || !current) return state;
          const existing = new Set(existingIds);
          const next = current.filter((id) => existing.has(id));
          return next.length === current.length ? state : { favoritesByUser: { ...state.favoritesByUser, [userId]: next } };
        }),

      resetFilters: () => set({ searchTerm: '', showOnlyFavorites: false }),
    }),
    {
      name: 'cars-ui',
      version: 2, // v1 (lab 4) trzymało wspólną listę favoriteIds – po zmianie formatu zaczynamy od pustej
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ favoritesByUser: state.favoritesByUser }),
      migrate: () => ({ favoritesByUser: {} }),
    },
  ),
);

/** Ulubione aktualnie zalogowanego użytkownika. */
export function useFavoriteIds(): string[] {
  const userId = useAuthStore((s) => s.user?.id);
  return useCarsUiStore((s) => (userId ? (s.favoritesByUser[userId] ?? NO_FAVORITES) : NO_FAVORITES));
}
