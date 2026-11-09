import axios, { AxiosError } from 'axios';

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

  constructor(message: string, status: number | null, validationErrors: ValidationErrors | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

// Interceptor: zamienia błędy Axiosa na czytelne ApiError (komunikat dla użytkownika + status).
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ title?: string; errors?: ValidationErrors }>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(`Brak połączenia z Cars.API (${API_URL}). Czy backend jest uruchomiony?`, null),
      );
    }

    const { status, data } = error.response;
    if (status === 400 && data?.errors) {
      return Promise.reject(new ApiError(data.title ?? 'Błąd walidacji danych.', 400, data.errors));
    }
    if (status === 404) {
      return Promise.reject(new ApiError('Nie znaleziono zasobu.', 404));
    }
    return Promise.reject(new ApiError(`Serwer zwrócił błąd ${status}.`, status));
  },
);
