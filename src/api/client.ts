import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../utils/constants';
import type { ApiResponse, AuthTokens } from '../types';

const TOKEN_KEY = 'auth_tokens';

type LogoutCallback = () => void;

class ApiClient {
  private logoutCallback: LogoutCallback | null = null;
  private refreshPromise: Promise<AuthTokens | null> | null = null;

  setLogoutCallback(cb: LogoutCallback) {
    this.logoutCallback = cb;
  }

  async getTokens(): Promise<AuthTokens | null> {
    try {
      const raw = await SecureStore.getItemAsync(TOKEN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async setTokens(tokens: AuthTokens): Promise<void> {
    await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(tokens));
  }

  async clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }

  private async refreshTokens(): Promise<AuthTokens | null> {
    // Deduplicate concurrent refresh calls
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      try {
        const tokens = await this.getTokens();
        if (!tokens?.refreshToken) return null;

        const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        });

        if (!res.ok) return null;

        const data = await res.json();
        const newTokens: AuthTokens = data.data?.tokens ?? data.tokens;
        if (newTokens?.accessToken) {
          await this.setTokens(newTokens);
          return newTokens;
        }
        return null;
      } catch {
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async fetch<T = unknown>(
    endpoint: string,
    options: RequestInit & { skipAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    const { skipAuth = false, headers: customHeaders, ...rest } = options;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(customHeaders as Record<string, string>),
    };

    if (!skipAuth) {
      const tokens = await this.getTokens();
      if (tokens?.accessToken) {
        headers['Authorization'] = `Bearer ${tokens.accessToken}`;
      }
    }

    const url = `${API_BASE_URL}${endpoint}`;

    try {
      let response = await fetch(url, { ...rest, headers });

      // Auto-refresh on 401
      if (response.status === 401 && !skipAuth) {
        const newTokens = await this.refreshTokens();
        if (newTokens) {
          headers['Authorization'] = `Bearer ${newTokens.accessToken}`;
          response = await fetch(url, { ...rest, headers });
        } else {
          await this.clearTokens();
          this.logoutCallback?.();
          return { success: false, error: 'Session expired. Please log in again.' };
        }
      }

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `Request failed with status ${response.status}`,
          details: data.details,
        };
      }

      return { success: true, data: data.data ?? data };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error';
      return { success: false, error: message };
    }
  }

  get<T>(url: string, options?: RequestInit & { skipAuth?: boolean }) {
    return this.fetch<T>(url, { ...options, method: 'GET' });
  }

  post<T>(url: string, body?: unknown, options?: RequestInit & { skipAuth?: boolean }) {
    return this.fetch<T>(url, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(url: string, body?: unknown, options?: RequestInit & { skipAuth?: boolean }) {
    return this.fetch<T>(url, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  del<T>(url: string, options?: RequestInit & { skipAuth?: boolean }) {
    return this.fetch<T>(url, { ...options, method: 'DELETE' });
  }

  async upload<T>(url: string, formData: FormData): Promise<ApiResponse<T>> {
    const tokens = await this.getTokens();
    const headers: Record<string, string> = {};
    if (tokens?.accessToken) {
      headers['Authorization'] = `Bearer ${tokens.accessToken}`;
    }
    // Don't set Content-Type — fetch sets multipart boundary automatically
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers,
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Upload failed' };
      }
      return { success: true, data: data.data ?? data };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload error';
      return { success: false, error: message };
    }
  }
}

export const api = new ApiClient();
