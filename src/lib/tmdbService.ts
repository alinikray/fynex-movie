/**
 * @deprecated Import from `services/tmdb.service` or hooks from `hooks/useTmdb` instead.
 * Thin compatibility layer for pages not yet migrated to the new TMDb integration.
 */
import {
  getDiscoverMovies,
  getDiscoverSeries,
  getMovieDetails,
  getPopularMovies,
  getSimilarMovies,
  getTopRatedMovies,
  getTrendingMovies,
} from '../services/tmdb.service';
import type { TmdbSeriesListItem } from '../mappers/tmdbMappers';

export type TmdbSeries = TmdbSeriesListItem;

export async function fetchPopularMovies(page = 1) {
  const { results } = await getPopularMovies(page);
  return results;
}

export async function fetchTrendingMovies(timeWindow: 'day' | 'week' = 'week') {
  const { results } = await getTrendingMovies(timeWindow);
  return results;
}

export async function fetchTopRatedMovies(page = 1) {
  const { results } = await getTopRatedMovies(page);
  return results;
}

export async function fetchDiscoverMovies(page = 1) {
  try {
    return await getDiscoverMovies(page);
  } catch {
    return { results: [], totalPages: 1 };
  }
}

export async function fetchDiscoverSeries(page = 1) {
  try {
    return await getDiscoverSeries(page);
  } catch {
    return { results: [], totalPages: 1 };
  }
}

export async function fetchMovieDetails(tmdbId: string) {
  try {
    return await getMovieDetails(tmdbId);
  } catch {
    return null;
  }
}

export async function fetchSimilarMovies(tmdbId: string) {
  try {
    return await getSimilarMovies(tmdbId);
  } catch {
    return [];
  }
}
