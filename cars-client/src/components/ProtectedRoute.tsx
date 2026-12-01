import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isTokenExpired, useAuthStore } from '../store/useAuthStore';

/** Trasy wymagające zalogowania – bez ważnego tokenu przekierowanie na /login (z powrotem po zalogowaniu). */
export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user);
  const expiresAt = useAuthStore((s) => s.expiresAt);
  const location = useLocation();

  if (!user || isTokenExpired(expiresAt)) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
