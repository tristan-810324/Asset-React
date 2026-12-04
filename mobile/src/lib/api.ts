import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  roles: string[];
};

export type SignInResult =
  | { requiresEmailVerification: true; challengeId: string; email: string; message?: string }
  | { token: string; user: AuthUser };

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const TOKEN_KEY = 'yangaAssetAuthToken';
const configuredApiUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.endsWith('/api/v1')
    ? configuredApiUrl
    : `${configuredApiUrl}/api/v1`
  : '';

async function getToken() {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken() {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      'Hindi pa naka-set ang backend address. Gumawa ng mobile/.env mula sa mobile/.env.example, ilagay ang EXPO_PUBLIC_API_BASE_URL, at i-restart ang Expo.',
    );
  }

  const { auth = true, headers: requestHeaders, ...requestOptions } = options;
  const headers = new Headers(requestHeaders);
  if (requestOptions.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = await getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...requestOptions, headers });
  } catch {
    throw new ApiError(
      `Hindi makakonekta sa backend (${API_BASE_URL}). Tingnan ang internet, backend URL, at CORS configuration.`,
    );
  }

  const envelope = await response.json().catch(() => null) as {
    success?: boolean;
    data?: T;
    error?: { message?: string };
  } | null;
  if (!response.ok || !envelope?.success || envelope.data === undefined) {
    throw new ApiError(
      envelope?.error?.message || `Hindi na-process ang request (HTTP ${response.status}).`,
      response.status,
    );
  }
  return envelope.data;
}

export async function signIn(email: string, password: string) {
  return apiRequest<SignInResult>('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser() {
  return apiRequest<{ user: AuthUser }>('/auth/me').then((result) => result.user);
}

export const authStorage = { getToken, saveToken };
