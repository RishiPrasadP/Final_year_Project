import { getStoredTokens, request } from '@/services/httpClient';
import type { AuthResponse, AuthUser, TokenPair } from '@/types';

export const authService = {
  registerClient(payload: {
    name: string;
    mobile: string;
    email: string;
    aadhaar_identifier: string;
    address: string;
    password: string;
  }): Promise<AuthUser> {
    return request<AuthUser>('/auth/register/client', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  registerLawyer(payload: {
    name: string;
    bar_council_id: string;
    practice_area: string;
    experience_years: number;
    court: string;
    mobile: string;
    email: string;
    password: string;
  }): Promise<AuthUser> {
    return request<AuthUser>('/auth/register/lawyer', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  registerJudge(payload: {
    official_id: string;
    court: string;
    email: string;
    mobile: string;
    name: string;
    password: string;
  }): Promise<AuthUser> {
    return request<AuthUser>('/auth/register/judge', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  login(payload: { identifier: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  requestOtp(payload: { identifier: string; purpose?: 'login' | 'email_verification' | 'password_reset' }): Promise<{
    sent: boolean;
    purpose: string;
    expires_in_minutes: number;
  }> {
    return request('/auth/request-otp', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ identifier: payload.identifier, purpose: payload.purpose || 'login' }),
    });
  },

  verifyOtp(payload: { identifier: string; otp: string; purpose?: 'login' | 'email_verification' }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/verify-otp', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  verifyEmail(payload: { identifier: string; otp: string }): Promise<{ email_verified: boolean; user: AuthUser }> {
    return request('/auth/verify-email', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  forgotPassword(identifier: string): Promise<{ sent: boolean; expires_in_minutes: number }> {
    return request('/auth/forgot-password', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ identifier }),
    });
  },

  resetPassword(payload: { identifier: string; otp: string; new_password: string }): Promise<{ reset: boolean }> {
    return request('/auth/reset-password', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  refresh(refreshToken: string): Promise<TokenPair> {
    return request<TokenPair>('/auth/refresh', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  },

  logout(): Promise<{ logged_out: boolean }> {
    const tokens = getStoredTokens();
    return request<{ logged_out: boolean }>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: tokens?.refresh_token }),
    });
  },
};
