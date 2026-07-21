import { tmdbConfig } from './tmdb.config';

export class TmdbApiError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(message: string, status: number, body = '') {
    super(message);
    this.name = 'TmdbApiError';
    this.status = status;
    this.body = body;
  }
}

const ALLOWED_PATH_PREFIXES = [
  '/movie/',
  '/tv/',
  '/person/',
  '/genre/',
  '/search/',
  '/trending/',
  '/discover/',
  '/configuration',
];

function assertAllowedPath(path: string): void {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const allowed = ALLOWED_PATH_PREFIXES.some(
    (prefix) => normalized.startsWith(prefix) || normalized === prefix.replace(/\/$/, ''),
  );
  if (!allowed) {
    throw new TmdbApiError(`TMDb path not allowed: ${path}`, 403);
  }
}

export interface TmdbRequestOptions {
  params?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

/**
 * Centralized TMDb client — routes all requests through the Supabase Edge Function proxy
 * so the API key never reaches the browser.
 */
export async function tmdbRequest<T>(
  path: string,
  options: TmdbRequestOptions = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  assertAllowedPath(normalizedPath);

  const qs = new URLSearchParams({ path: normalizedPath });
  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined && value !== null) {
      qs.set(key, String(value));
    }
  }

  const url = `${tmdbConfig.proxyUrl}?${qs.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${tmdbConfig.supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: options.signal,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network request failed';
    throw new TmdbApiError(message, 0);
  }

  const text = await response.text();
  let payload: unknown;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    throw new TmdbApiError('Invalid JSON response from TMDb proxy', response.status, text);
  }

  if (!response.ok) {
    const errorMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `TMDb proxy request failed (${response.status})`;
    throw new TmdbApiError(errorMessage, response.status, text);
  }

  return payload as T;
}

export { tmdbConfig };
