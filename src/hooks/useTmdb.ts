import { useCallback, useEffect, useRef, useState } from 'react';
import { TmdbApiError } from '../api/tmdb';
import type { TmdbTimeWindow } from '../api/tmdb.types';
import {
  getDiscoverMovies,
  getDiscoverSeries,
  getMovieDetails,
  getPopularMovies,
  getPopularSeries,
  getSimilarMovies,
  getTopRatedMovies,
  getTrendingMovies,
  type PaginatedMovies,
  type PaginatedSeries,
} from '../services/tmdb.service';
import type { Movie } from '../types';
import type { TmdbSeriesListItem } from '../mappers/tmdbMappers';

export interface UseTmdbResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof TmdbApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}

function useTmdbQuery<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: unknown[],
  initialData: T,
): UseTmdbResult<T> {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current(controller.signal);
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled && !controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken]);

  return { data, loading, error, refetch };
}

const EMPTY_MOVIES: Movie[] = [];
const EMPTY_PAGINATED: PaginatedMovies = {
  results: EMPTY_MOVIES,
  page: 1,
  totalPages: 1,
  totalResults: 0,
};
const EMPTY_SERIES_PAGE: PaginatedSeries = {
  results: [],
  page: 1,
  totalPages: 1,
  totalResults: 0,
};

export function useTrendingMovies(
  timeWindow: TmdbTimeWindow = 'week',
  page = 1,
): UseTmdbResult<Movie[]> {
  const query = useTmdbQuery(
    (signal) => getTrendingMovies(timeWindow, page, signal).then((r) => r.results),
    [timeWindow, page],
    EMPTY_MOVIES,
  );
  return query;
}

export function usePopularMovies(page = 1): UseTmdbResult<Movie[]> {
  return useTmdbQuery(
    (signal) => getPopularMovies(page, signal).then((r) => r.results),
    [page],
    EMPTY_MOVIES,
  );
}

export function useTopRatedMovies(page = 1): UseTmdbResult<Movie[]> {
  return useTmdbQuery(
    (signal) => getTopRatedMovies(page, signal).then((r) => r.results),
    [page],
    EMPTY_MOVIES,
  );
}

export function useDiscoverMovies(page = 1): UseTmdbResult<PaginatedMovies> {
  return useTmdbQuery(
    (signal) => getDiscoverMovies(page, signal),
    [page],
    EMPTY_PAGINATED,
  );
}

export function useDiscoverSeries(page = 1): UseTmdbResult<PaginatedSeries> {
  return useTmdbQuery(
    (signal) => getDiscoverSeries(page, signal),
    [page],
    EMPTY_SERIES_PAGE,
  );
}

export function usePopularSeries(page = 1): UseTmdbResult<PaginatedSeries> {
  return useTmdbQuery(
    (signal) => getPopularSeries(page, signal),
    [page],
    EMPTY_SERIES_PAGE,
  );
}

export function useMovieDetails(tmdbId: string | null): UseTmdbResult<Movie | null> {
  return useTmdbQuery(
    (signal) => (tmdbId ? getMovieDetails(tmdbId, signal) : Promise.resolve(null)),
    [tmdbId],
    null,
  );
}

export function useSimilarMovies(tmdbId: string | null): UseTmdbResult<Movie[]> {
  return useTmdbQuery(
    (signal) => (tmdbId ? getSimilarMovies(tmdbId, signal) : Promise.resolve([])),
    [tmdbId],
    EMPTY_MOVIES,
  );
}

export type { TmdbSeriesListItem };
