import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface CarsUiState {
  searchTerm: string;
  showOnlyFavorites: boolean;
  favoriteIds: string[];

  setSearchTerm: (term: string) => void;
  setShowOnlyFavorites: (value: boolean) => void;
  toggleFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  /** Usuwa z ulubionych identyfikatory, których nie ma już w backendzie. */
  syncFavorites: (existingIds: string[]) => void;
}

/**
 * Globalny magazyn stanu interfejsu (Zustand).
 * W localStorage (klucz "cars-ui") zapisywane są tylko ulubione – wyszukiwanie i filtr resetują się po odświeżeniu.
 */
export const useCarsUiStore = create<CarsUiState>()(
  persist(
    (set) => ({
      searchTerm: '',
      showOnlyFavorites: false,
      favoriteIds: [],

      setSearchTerm: (term) => set({ searchTerm: term }),
      setShowOnlyFavorites: (value) => set({ showOnlyFavorites: value }),

      toggleFavorite: (id) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((favId) => favId !== id)
            : [...state.favoriteIds, id],
        })),

      removeFavorite: (id) => set((state) => ({ favoriteIds: state.favoriteIds.filter((favId) => favId !== id) })),

      syncFavorites: (existingIds) =>
        set((state) => {
          const existing = new Set(existingIds);
          const favoriteIds = state.favoriteIds.filter((id) => existing.has(id));
          return favoriteIds.length === state.favoriteIds.length ? state : { favoriteIds };
        }),
    }),
    {
      name: 'cars-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
    },
  ),
);
