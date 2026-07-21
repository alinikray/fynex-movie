import { useState, useEffect } from 'react';
import { tmdbRequest } from '../api/tmdb';
import { TmdbPaginatedResponse, TmdbMovieListItem } from '../api/tmdb.types';
import { tmdbBackdropUrl } from '../utils/tmdbImages';

interface TmdbGenre {
  id: number;
  name: string;
}

interface GenreMovie {
  genreName: string;
  backdropUrl: string;
  movieId: number;
}

const GENRE_CACHE_KEY = 'genre_movies_cache';
const GENRE_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

const GENRE_NAMES = [
  'Sci-Fi',
  'Romance',
  'Horror',
  'Thriller',
  'Comedy',
  'Drama',
  'Action',
  'Family',
  'Mystery',
  'Fantasy',
  'Adventure',
  'Crime',
  'Documentary',
  'Animation',
];

function getGenreCache(): { data: GenreMovie[]; timestamp: number } | null {
  try {
    const cached = localStorage.getItem(GENRE_CACHE_KEY);
    if (!cached) return null;
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > GENRE_CACHE_DURATION) {
      localStorage.removeItem(GENRE_CACHE_KEY);
      return null;
    }
    return { data, timestamp };
  } catch {
    return null;
  }
}

function setGenreCache(data: GenreMovie[]): void {
  try {
    localStorage.setItem(GENRE_CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (e) {
    console.error('Failed to cache genre data:', e);
  }
}

export function useGenres() {
  const [genreMovies, setGenreMovies] = useState<GenreMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchGenreMovies() {
      try {
        setLoading(true);
        setError(null);

        // Check cache first
        const cached = getGenreCache();
        if (cached) {
          setGenreMovies(cached.data);
          setLoading(false);
          return;
        }

        // Fetch genre list from TMDB
        const genreResponse = await tmdbRequest<{ genres: TmdbGenre[] }>('genre/movie/list');
        const tmdbGenres = genreResponse.genres;

        // Create a map of genre name to TMDB genre ID
        const genreNameToId = new Map<string, number>();
        tmdbGenres.forEach((genre) => {
          genreNameToId.set(genre.name.toLowerCase(), genre.id);
        });

        // Map our genre names to TMDB genre IDs
        const genreIds = GENRE_NAMES.map((name) => {
          const id = genreNameToId.get(name.toLowerCase());
          if (!id) {
            console.warn(`Genre not found in TMDB: ${name}`);
            return null;
          }
          return { name, id };
        }).filter((item): item is { name: string; id: number } => item !== null);

        // Fetch a popular movie for each genre in parallel
        const moviePromises = genreIds.map(async ({ name, id }) => {
          try {
            const response = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>(
              'discover/movie',
              {
                params: {
                  with_genres: id,
                  sort_by: 'popularity.desc',
                  page: 1,
                },
              }
            );

            // Find first movie with backdrop
            const movieWithBackdrop = response.results.find(
              (movie) => movie.backdrop_path
            );

            if (!movieWithBackdrop) {
              // Try next page if no backdrop found
              const page2Response = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>(
                'discover/movie',
                {
                  params: {
                    with_genres: id,
                    sort_by: 'popularity.desc',
                    page: 2,
                  },
                }
              );
              const movieWithBackdropPage2 = page2Response.results.find(
                (movie) => movie.backdrop_path
              );
              
              if (movieWithBackdropPage2) {
                return {
                  genreName: name,
                  backdropUrl: tmdbBackdropUrl(movieWithBackdropPage2.backdrop_path, 'w780') || '',
                  movieId: movieWithBackdropPage2.id,
                };
              }
            }

            return {
              genreName: name,
              backdropUrl: movieWithBackdrop
                ? tmdbBackdropUrl(movieWithBackdrop.backdrop_path, 'w780') || ''
                : '',
              movieId: movieWithBackdrop?.id || 0,
            };
          } catch (err) {
            console.error(`Error fetching movie for genre ${name}:`, err);
            return {
              genreName: name,
              backdropUrl: '',
              movieId: 0,
            };
          }
        });

        const results = await Promise.all(moviePromises);

        // Cache the results
        setGenreCache(results);
        setGenreMovies(results);
      } catch (err) {
        console.error('Error fetching genre movies:', err);
        setError('Failed to load genres');
      } finally {
        setLoading(false);
      }
    }

    fetchGenreMovies();
  }, []);

  return { genreMovies, loading, error, genreNames: GENRE_NAMES };
}
