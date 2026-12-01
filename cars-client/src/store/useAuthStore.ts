import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthResponse, User } from '../models/User';
import { ADMIN_ROLE } from '../models/User';

export type LogoutReason = 'manual' | 'expired';

interface AuthState {
  user: User | null;
  token: string | null;
  expiresAt: string | null;
  /** Komunikat pokazywany na stronie logowania (np. po wygaśnięciu sesji). */
  sessionMessage: string | null;

  login: (auth: AuthResponse) => void;
  logout: (reason?: LogoutReason) => void;
  clearSessionMessage: () => void;
}

/**
 * Stan zalogowanego użytkownika (Zustand + persist w localStorage pod kluczem "cars-auth").
 * Token JWT dołącza do żądań interceptor Axiosa (services/api.ts).
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      expiresAt: null,
      sessionMessage: null,

      login: ({ user, token, expiresAt }) => set({ user, token, expiresAt, sessionMessage: null }),

      logout: (reason = 'manual') =>
        set({
          user: null,
          token: null,
          expiresAt: null,
          sessionMessage: reason === 'expired' ? 'Sesja wygasła lub token jest nieprawidłowy – zaloguj się ponownie.' : null,
        }),

      clearSessionMessage: () => set({ sessionMessage: null }),
    }),
    {
      name: 'cars-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user, token: s.token, expiresAt: s.expiresAt }),
    },
  ),
);

export const isTokenExpired = (expiresAt: string | null) => !expiresAt || new Date(expiresAt).getTime() <= Date.now();

export const useIsAdmin = () => useAuthStore((s) => s.user?.roles.includes(ADMIN_ROLE) ?? false);
