import type { AuthResponse, MessageResponse, User } from '../models/User';
import { api } from './api';

export interface RegisterInput {
  email: string;
  displayName: string;
  password: string;
}

export interface DevEmail {
  to: string;
  subject: string;
  html: string;
  links: string[];
  sentAt: string;
}

// Endpointy AccountController: /api/account/...
export const accountService = {
  async register(data: RegisterInput): Promise<MessageResponse> {
    return (await api.post<MessageResponse>('/account/register', data)).data;
  },

  async confirmEmail(userId: string, token: string): Promise<MessageResponse> {
    return (await api.post<MessageResponse>('/account/confirm-email', { userId, token })).data;
  },

  async resendConfirmation(email: string): Promise<MessageResponse> {
    return (await api.post<MessageResponse>('/account/resend-confirmation', { email })).data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    return (await api.post<AuthResponse>('/account/login', { email, password })).data;
  },

  async me(): Promise<User> {
    return (await api.get<User>('/account/me')).data;
  },

  async forgotPassword(email: string): Promise<MessageResponse> {
    return (await api.post<MessageResponse>('/account/forgot-password', { email })).data;
  },

  async resetPassword(email: string, token: string, newPassword: string): Promise<MessageResponse> {
    return (await api.post<MessageResponse>('/account/reset-password', { email, token, newPassword })).data;
  },

  /** Skrzynka deweloperska (tylko Development, gdy brak SMTP). */
  async devEmails(): Promise<DevEmail[]> {
    return (await api.get<DevEmail[]>('/dev/emails')).data;
  },
};
