import axios, { AxiosError } from 'axios';
import { isTokenExpired, useAuthStore } from '../store/useAuthStore';

// Adres backendu z konfiguracji środowiska (.env.development → VITE_API_URL).
export const API_URL = import.meta.env.VITE_API_URL;

/** Wspólna instancja Axios dla całej aplikacji. */
export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

/** Błędy pól z odpowiedzi 400 (ValidationProblemDetails z Cars.API): { Brand: ['...'], ... } */
export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  status: number | null;
  validationErrors: ValidationErrors | null;
  /** Pole "type" z ProblemDetails, np. "email-not-confirmed" */
  type: string | null;

  constructor(message: string, status: number | null, validationErrors: ValidationErrors | null = null, type: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
    this.type = type;
  }
}

// Interceptor żądań: automatycznie dołącza JWT (Authorization: Bearer ...) do każdego żądania.
api.interceptors.request.use((config) => {
  const { token, expiresAt, logout } = useAuthStore.getState();
  if (token) {
    if (isTokenExpired(expiresAt)) {
      // token wygasł po stronie klienta – nie wysyłamy go, sesja kończy się od razu
      logout('expired');
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor odpowiedzi: zamienia błędy Axiosa na czytelne ApiError; 401 przy wysłanym tokenie = koniec sesji.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ title?: string; type?: string; errors?: ValidationErrors }>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(`Brak połączenia z Cars.API (${API_URL}). Czy backend jest uruchomiony?`, null),
      );
    }

    const { status, data } = error.response;
    const sentToken = Boolean(error.config?.headers?.Authorization);

    if (status === 401 && sentToken) {
      // token wygasł lub jest niepoprawny → wylogowanie; ProtectedRoute przeniesie na /login
      useAuthStore.getState().logout('expired');
      return Promise.reject(new ApiError('Sesja wygasła – zaloguj się ponownie.', 401));
    }
    if (status === 400 && data?.errors) {
      return Promise.reject(new ApiError(data.title ?? 'Błąd walidacji danych.', 400, data.errors));
    }
    if (status === 403 && sentToken) {
      return Promise.reject(new ApiError('Brak uprawnień do tej operacji (wymagana rola Admin).', 403));
    }
    if (status === 404) {
      return Promise.reject(new ApiError(data?.title ?? 'Nie znaleziono zasobu.', 404));
    }
    return Promise.reject(new ApiError(data?.title ?? `Serwer zwrócił błąd ${status}.`, status, null, data?.type ?? null));
  },
);
