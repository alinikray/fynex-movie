import type { Movie, Series } from '../types';
import type { TmdbCastMember, TmdbCrewMember, TmdbMovieDetails, TmdbMovieListItem } from '../api/tmdb.types';
import { tmdbBackdropUrl, tmdbPosterUrl, tmdbProfileUrl } from '../utils/tmdbImages';

export const TMDB_MOVIE_GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

export const TMDB_TV_GENRE_MAP: Record<number, string> = {
  ...TMDB_MOVIE_GENRE_MAP,
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

function resolveGenreNames(item: TmdbMovieListItem, tv = false): string[] {
  const map = tv ? TMDB_TV_GENRE_MAP : TMDB_MOVIE_GENRE_MAP;

  if (item.genres?.length) {
    return item.genres.map((g) => g.name);
  }

  return (item.genre_ids ?? [])
    .map((id) => map[id])
    .filter((name): name is string => Boolean(name));
}

function extractYear(date?: string): number {
  if (!date) return 0;
  const year = parseInt(date.substring(0, 4), 10);
  return Number.isNaN(year) ? 0 : year;
}

export function mapTmdbMovieToMovie(item: TmdbMovieListItem, options?: { isTrending?: boolean }): Movie {
  const title = item.title ?? item.name ?? item.original_title ?? item.original_name ?? '';
  const releaseDate = item.release_date ?? item.first_air_date;
  const isTv = !!item.name || !!item.first_air_date;
  const network = isTv 
    ? (item.networks?.[0]?.name ?? '')
    : (item.production_companies?.[0]?.name ?? '');

  return {
    id: String(item.id),
    title,
    titlePersian: '',
    year: extractYear(releaseDate),
    rating: Math.round((item.vote_average ?? 0) * 10) / 10,
    duration: item.runtime ?? 0,
    genres: resolveGenreNames(item, isTv),
    description: item.overview ?? '',
    poster: tmdbPosterUrl(item.poster_path),
    backdrop: tmdbBackdropUrl(item.backdrop_path),
    trailer: '',
    cast: [],
    director: '',
    country: item.production_countries?.[0]?.iso_3166_1 ?? '',
    language: item.original_language ?? '',
    isFeatured: (item.vote_average ?? 0) >= 7.5,
    isTrending: options?.isTrending ?? false,
    isNewRelease: extractYear(releaseDate) >= new Date().getFullYear() - 1,
    quality: '4K',
    network,
  };
}

export function mapTmdbMovieDetailsToMovie(
  details: TmdbMovieDetails,
  credits?: { cast: TmdbCastMember[]; crew: TmdbCrewMember[] },
): Movie {
  const trailer = details.videos?.results?.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube',
  );

  const cast = (credits?.cast ?? details.credits?.cast ?? [])
    .slice(0, 12)
    .map((member) => ({
      id: String(member.id),
      name: member.name,
      namePersian: '',
      role: member.character,
      photo: tmdbProfileUrl(member.profile_path),
    }));

  const director =
    (credits?.crew ?? details.credits?.crew ?? []).find((c) => c.job === 'Director')?.name ?? '';

  const base = mapTmdbMovieToMovie(details);

  return {
    ...base,
    genres: details.genres?.length ? details.genres.map((g) => g.name) : base.genres,
    trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
    cast,
    director,
    country: details.production_countries?.[0]?.iso_3166_1 ?? base.country,
    duration: details.runtime ?? base.duration,
  };
}

/** @deprecated Use mapTmdbMovieToMovie — kept for discover/TV list items mapped as series-like rows */
export interface TmdbSeriesListItem {
  id: string;
  name: string;
  originalName: string;
  overview: string;
  poster: string;
  backdrop: string;
  rating: number;
  firstAirDate: string;
  year: number;
  genres: string[];
  language: string;
}

export function mapTmdbTvListItem(item: TmdbMovieListItem): TmdbSeriesListItem {
  return {
    id: String(item.id),
    name: item.name ?? item.original_name ?? '',
    originalName: item.original_name ?? '',
    overview: item.overview ?? '',
    poster: tmdbPosterUrl(item.poster_path),
    backdrop: tmdbBackdropUrl(item.backdrop_path),
    rating: Math.round((item.vote_average ?? 0) * 10) / 10,
    firstAirDate: item.first_air_date ?? '',
    year: extractYear(item.first_air_date),
    genres: resolveGenreNames(item, true),
    language: item.original_language ?? '',
  };
}

export function mapTmdbSeriesListItemToSeries(item: TmdbSeriesListItem): Series {
  return {
    id: item.id,
    title: item.name,
    titlePersian: '',
    year: item.year,
    rating: item.rating,
    genres: item.genres,
    description: item.overview,
    poster: item.poster,
    backdrop: item.backdrop,
    trailer: '',
    cast: [],
    creator: '',
    seasons: [],
    status: 'ongoing',
    country: '',
    language: item.language,
    isPopular: true,
    quality: '4K',
    network: '',
  };
}
