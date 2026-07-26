/**
 * Authentication type definitions
 * Validates: Requirements 1.1, 1.3, 1.5
 */

export interface AuthenticatedUser {
  id: string;
  email: string;
  themePreference?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  error: string | null;
}
