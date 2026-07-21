import { tmdbRequest } from '../api/tmdb';
import type {
  TmdbCreditsResponse,
  TmdbMovieDetails,
  TmdbMovieListItem,
  TmdbPaginatedResponse,
  TmdbTimeWindow,
} from '../api/tmdb.types';
import {
  mapTmdbMovieDetailsToMovie,
  mapTmdbMovieToMovie,
  mapTmdbTvListItem,
  type TmdbSeriesListItem,
} from '../mappers/tmdbMappers';
import type { Movie } from '../types';

export interface PaginatedMovies {
  results: Movie[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export interface PaginatedSeries {
  results: TmdbSeriesListItem[];
  page: number;
  totalPages: number;
  totalResults: number;
}

function mapPaginatedMovies(
  response: TmdbPaginatedResponse<TmdbMovieListItem>,
  options?: { isTrending?: boolean },
): PaginatedMovies {
  return {
    results: response.results.map((item) => mapTmdbMovieToMovie(item, options)),
    page: response.page,
    totalPages: response.total_pages,
    totalResults: response.total_results,
  };
}

/** Trending movies — `/trending/movie/{time_window}` */
export async function getTrendingMovies(
  timeWindow: TmdbTimeWindow = 'week',
  page = 1,
  signal?: AbortSignal,
): Promise<PaginatedMovies> {
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>(
    `/trending/movie/${timeWindow}`,
    { params: { page }, signal },
  );
  return mapPaginatedMovies(data, { isTrending: true });
}

/** Popular movies — `/movie/popular` */
export async function getPopularMovies(page = 1, signal?: AbortSignal): Promise<PaginatedMovies> {
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>('/movie/popular', {
    params: { page },
    signal,
  });
  return mapPaginatedMovies(data);
}

/** Top rated movies — `/movie/top_rated` */
export async function getTopRatedMovies(page = 1, signal?: AbortSignal): Promise<PaginatedMovies> {
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>('/movie/top_rated', {
    params: { page },
    signal,
  });
  return mapPaginatedMovies(data);
}

/** Discover movies — `/discover/movie` */
export async function getDiscoverMovies(page = 1, signal?: AbortSignal): Promise<PaginatedMovies> {
  const today = new Date().toISOString().split('T')[0];
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>('/discover/movie', {
    params: {
      sort_by: 'primary_release_date.desc',
      include_adult: 'false',
      include_video: 'false',
      'primary_release_date.lte': today,
      'vote_count.gte': '300',
      'vote_average.gte': '6.5',
      'with_release_type': '2|3',
      page,
    },
    signal,
  });
  return mapPaginatedMovies(data);
}

/** Discover TV series — `/discover/tv` */
export async function getDiscoverSeries(page = 1, signal?: AbortSignal): Promise<PaginatedSeries> {
  const today = new Date().toISOString().split('T')[0];
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>('/discover/tv', {
    params: {
      sort_by: 'first_air_date.desc',
      include_adult: 'false',
      'first_air_date.lte': today,
      'vote_count.gte': '300',
      'vote_average.gte': '6.5',
      page,
    },
    signal,
  });
  return {
    results: data.results.map(mapTmdbTvListItem),
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
}

/** Popular TV series — `/tv/popular` */
export async function getPopularSeries(page = 1, signal?: AbortSignal): Promise<PaginatedSeries> {
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>('/tv/popular', {
    params: { page },
    signal,
  });
  return {
    results: data.results.map(mapTmdbTvListItem),
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
}

/** Movie details with credits and videos */
export async function getMovieDetails(tmdbId: string | number, signal?: AbortSignal): Promise<Movie | null> {
  const id = String(tmdbId);
  const [details, credits] = await Promise.all([
    tmdbRequest<TmdbMovieDetails>(`/movie/${id}`, {
      params: { append_to_response: 'videos' },
      signal,
    }),
    tmdbRequest<TmdbCreditsResponse>(`/movie/${id}/credits`, { signal }),
  ]);
  return mapTmdbMovieDetailsToMovie(details, credits);
}

/** Similar movies — `/movie/{id}/similar` */
export async function getSimilarMovies(tmdbId: string | number, signal?: AbortSignal): Promise<Movie[]> {
  const data = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>(
    `/movie/${tmdbId}/similar`,
    { signal },
  );
  return data.results.slice(0, 12).map((item) => mapTmdbMovieToMovie(item));
}
