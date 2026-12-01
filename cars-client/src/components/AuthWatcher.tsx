import { useEffect } from 'react';
import { isTokenExpired, useAuthStore } from '../store/useAuthStore';

/** Wylogowuje automatycznie w chwili wygaśnięcia JWT (także po odświeżeniu strony z przeterminowanym tokenem). */
export function AuthWatcher() {
  const expiresAt = useAuthStore((s) => s.expiresAt);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!expiresAt) return;
    if (isTokenExpired(expiresAt)) {
      logout('expired');
      return;
    }
    const ms = Math.min(new Date(expiresAt).getTime() - Date.now(), 2_147_483_647);
    const timer = window.setTimeout(() => logout('expired'), ms);
    return () => window.clearTimeout(timer);
  }, [expiresAt, logout]);

  return null;
}
