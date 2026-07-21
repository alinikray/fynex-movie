import { tmdbConfig } from '../api/tmdb.config';

export type TmdbImageSize =
  | 'w92'
  | 'w154'
  | 'w185'
  | 'w300'
  | 'w342'
  | 'w400'
  | 'w500'
  | 'w780'
  | 'w1280'
  | 'original';

/**
 * Build a TMDb CDN URL from a path or pass through an absolute URL unchanged.
 */
export function tmdbImageUrl(
  path: string | null | undefined,
  size: TmdbImageSize = 'w500',
): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${tmdbConfig.imageBaseUrl}/${size}${normalized}`;
}

export function tmdbPosterUrl(path: string | null | undefined, size: TmdbImageSize = 'w342'): string {
  return tmdbImageUrl(path, size);
}

export function tmdbBackdropUrl(path: string | null | undefined, size: TmdbImageSize = 'w1280'): string {
  return tmdbImageUrl(path, size);
}

export function tmdbProfileUrl(path: string | null | undefined, size: TmdbImageSize = 'w185'): string {
  return tmdbImageUrl(path, size);
}

export function tmdbStillUrl(path: string | null | undefined, size: TmdbImageSize = 'w400'): string {
  return tmdbImageUrl(path, size);
}
