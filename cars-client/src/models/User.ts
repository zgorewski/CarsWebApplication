export interface User {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
}

/** Odpowiedź POST /api/account/login */
export interface AuthResponse {
  token: string;
  expiresAt: string; // ISO, UTC
  user: User;
}

export interface MessageResponse {
  message: string;
}

export const ADMIN_ROLE = 'Admin';
