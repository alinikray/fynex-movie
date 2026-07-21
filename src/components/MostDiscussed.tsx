import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageSquare, TrendingUp, Flame, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { tmdbRequest } from '../api/tmdb';
import { TmdbPaginatedResponse, TmdbMovieListItem } from '../api/tmdb.types';
import { tmdbPosterUrl, tmdbBackdropUrl } from '../utils/tmdbImages';

interface MovieDetails {
  overview: string;
  genres: string[];
  runtime: number | null;
}

interface DiscussedItem {
  id: number;
  title: string;
  year: number;
  rating: number;
  backdrop: string;
  poster: string;
  comments: number;
  trend: string;
  hot: boolean;
  details?: MovieDetails;
}

const CACHE_KEY = 'most_discussed_cache';
const DETAILS_CACHE_KEY = 'movie_details_cache';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
const DETAILS_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

function getCache(): { data: DiscussedItem[]; timestamp: number } | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return { data, timestamp };
  } catch {
    return null;
  }
}

function setCache(data: DiscussedItem[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (e) {
    console.error('Failed to cache data:', e);
  }
}

function getDetailsCache(): Map<number, MovieDetails> {
  try {
    const cached = localStorage.getItem(DETAILS_CACHE_KEY);
    if (!cached) return new Map();
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > DETAILS_CACHE_DURATION) {
      localStorage.removeItem(DETAILS_CACHE_KEY);
      return new Map();
    }
    return new Map(data);
  } catch {
    return new Map();
  }
}

function setDetailsCache(cache: Map<number, MovieDetails>): void {
  try {
    const data = Array.from(cache.entries());
    localStorage.setItem(DETAILS_CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (e) {
    console.error('Failed to cache details:', e);
  }
}

async function fetchMovieDetails(movieId: number): Promise<MovieDetails | null> {
  const cache = getDetailsCache();
  if (cache.has(movieId)) {
    return cache.get(movieId)!;
  }

  try {
    const response = await tmdbRequest<TmdbMovieListItem>(`movie/${movieId}`);
    const details: MovieDetails = {
      overview: response.overview || '',
      genres: response.genres?.map(g => g.name) || [],
      runtime: response.runtime || null,
    };
    
    cache.set(movieId, details);
    setDetailsCache(cache);
    return details;
  } catch (err) {
    console.error('Error fetching movie details:', err);
    return null;
  }
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

function formatTrend(popularity: number): string {
  const views = Math.floor(popularity);
  if (views >= 1000) {
    return `+${(views / 1000).toFixed(1)}K today`;
  }
  return `+${views} today`;
}

interface MovieCardProps {
  item: DiscussedItem;
  index: number;
  fetchMovieDetails: (id: number) => Promise<MovieDetails | null>;
}

function MovieCard({ item, index, fetchMovieDetails }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [details, setDetails] = useState<MovieDetails | null>(item.details || null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isHovered && !details && !isLoading) {
      setIsLoading(true);
      fetchMovieDetails(item.id).then((fetchedDetails) => {
        if (fetchedDetails) {
          setDetails(fetchedDetails);
        }
        setIsLoading(false);
      });
    }
  }, [isHovered, details, isLoading, item.id, fetchMovieDetails]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -3 }}
    >
      <Link to={`/movie/${item.id}`}>
        <div 
          className="glass rounded-2xl overflow-hidden group hover:border-accent-500/30 transition-all h-full flex flex-col"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* 16:9 Backdrop */}
          <div className="relative aspect-video mx-3 mt-3 overflow-hidden rounded-2xl">
            <img
              src={item.backdrop}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.22)' }}
              loading="lazy"
            />
            {/* Hover darkening overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 0.4 : 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-black pointer-events-none"
              style={{ borderRadius: 'inherit' }}
            />
            {/* Hot badge */}
            {item.hot && (
              <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-orange-500/90 text-white text-[10px] font-bold z-10">
                <Flame className="w-2.5 h-2.5" />
                Hot
              </div>
            )}
            {/* Overview on hover */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 p-3 flex flex-col justify-end z-10"
              style={{ borderRadius: 'inherit' }}
            >
              {details ? (
                <p className="text-white text-xs line-clamp-3 leading-relaxed">
                  {details.overview || 'No overview available.'}
                </p>
              ) : (
                <div className="text-white text-xs">
                  {isLoading ? 'Loading...' : ''}
                </div>
              )}
            </motion.div>
          </div>

          {/* Content below image - fixed height */}
          <div className="p-3 relative flex-1 flex flex-col min-h-[100px]">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="flex items-center gap-0.5 text-yellow-400 text-xs font-semibold">
                <Star className="w-3 h-3 fill-current" />{item.rating}
              </span>
            </div>
            <h3 className="text-white font-semibold text-sm truncate mb-2 group-hover:text-accent-400 transition-colors">
              {item.title}
            </h3>
            {details && details.genres.length > 0 && (
              <div className="flex gap-1 overflow-hidden">
                {details.genres.slice(0, 2).map((genre) => (
                  <span key={genre} className="px-2 py-0.5 bg-dark-800 text-gray-400 text-[10px] rounded-full whitespace-nowrap">
                    {genre}
                  </span>
                ))}
              </div>
            )}
            {/* Bottom row - comments */}
            <div className="mt-auto pt-2 flex items-center gap-1 text-xs">
              <MessageSquare className="w-3.5 h-3.5 text-accent-400" />
              <span className="text-white font-semibold">comments {item.comments.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function MostDiscussed() {
  const [discussedContent, setDiscussedContent] = useState<DiscussedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMostDiscussed() {
      try {
        setLoading(true);
        setError(null);

        // Check cache first
        const cached = getCache();
        if (cached) {
          setDiscussedContent(cached.data);
          setLoading(false);
          return;
        }

        // Fetch discover movies with specified filters
        const response = await tmdbRequest<TmdbPaginatedResponse<TmdbMovieListItem>>(
          'discover/movie',
          {
            params: {
              sort_by: 'popularity.desc',
              'vote_count.gte': 1000,
              'vote_average.gte': 6.5,
              'release_date.lte': getTodayDate(),
              include_adult: false,
              include_video: false,
              with_release_type: '2|3',
              page: 1,
            },
          }
        );

        // Transform TMDb data to our format (first 12 movies)
        const transformedItems: DiscussedItem[] = response.results
          .slice(0, 12)
          .map((item, index) => {
            const year = item.release_date ? new Date(item.release_date).getFullYear() : new Date().getFullYear();
            const popularity = item.popularity || 0;
            const voteCount = item.vote_count || 0;
            
            // Use vote_count as a proxy for engagement/comments
            const comments = voteCount;
            
            return {
              id: item.id,
              title: item.title || 'Unknown',
              year,
              rating: Math.round(item.vote_average * 10) / 10,
              backdrop: tmdbBackdropUrl(item.backdrop_path, 'w780') || 'https://images.pexels.com/photos/1813273/pexels-photo-1813273.jpeg?auto=compress&cs=tinysrgb&w=1920',
              poster: tmdbPosterUrl(item.poster_path, 'w342') || 'https://images.pexels.com/photos/1813273/pexels-photo-1813273.jpeg?auto=compress&cs=tinysrgb&w=1920',
              comments,
              trend: formatTrend(popularity),
              hot: index < 3, // Top 3 items get "Hot" badge
            };
          });

        // Cache the results
        setCache(transformedItems);
        setDiscussedContent(transformedItems);
      } catch (err) {
        console.error('Error fetching most discussed content:', err);
        setError('Failed to load content');
      } finally {
        setLoading(false);
      }
    }

    fetchMostDiscussed();
  }, []);

  const handleRetry = () => {
    localStorage.removeItem(CACHE_KEY);
    window.location.reload();
  };

  if (loading) {
    return (
      <section className="px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <MessageSquare className="w-5 h-5 text-accent-400" />
              <h2 className="text-xl md:text-2xl font-bold text-white">Most Discussed</h2>
            </div>
            <p className="text-sm text-gray-500">پربحث‌ترین‌ها</p>
          </div>
          <Link to="/search?sort=discussed" className="flex items-center gap-1 text-sm text-accent-400 hover:text-accent-300 transition-colors">
            See All
            <TrendingUp className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {[...Array(8)].map((_, index) => (
            <div key={index} className="glass rounded-2xl overflow-hidden animate-pulse h-full flex flex-col">
              <div className="relative aspect-video mx-3 mt-3">
                <div className="w-full h-full bg-dark-800 rounded-2xl shadow-lg" style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.22)' }} />
              </div>
              <div className="p-3 flex-1 flex flex-col min-h-[100px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="h-3 bg-dark-800 rounded w-8" />
                  <div className="h-3 bg-dark-800 rounded w-2" />
                  <div className="h-3 bg-dark-800 rounded w-8" />
                </div>
                <div className="h-4 bg-dark-800 rounded w-3/4 mb-2" />
                <div className="flex gap-1">
                  <div className="h-5 bg-dark-800 rounded w-12" />
                  <div className="h-5 bg-dark-800 rounded w-12" />
                </div>
                <div className="mt-auto pt-2 h-3 bg-dark-800 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <MessageSquare className="w-5 h-5 text-accent-400" />
              <h2 className="text-xl md:text-2xl font-bold text-white">Most Discussed</h2>
            </div>
            <p className="text-sm text-gray-500">پربحث‌ترین‌ها</p>
          </div>
          <Link to="/search?sort=discussed" className="flex items-center gap-1 text-sm text-accent-400 hover:text-accent-300 transition-colors">
            See All
            <TrendingUp className="w-4 h-4" />
          </Link>
        </div>

        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-gray-500">{error}</p>
          <button
            onClick={handleRetry}
            className="mt-4 px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <MessageSquare className="w-5 h-5 text-accent-400" />
            <h2 className="text-xl md:text-2xl font-bold text-white">Most Discussed</h2>
          </div>
          <p className="text-sm text-gray-500">پربحث‌ترین‌ها</p>
        </div>
        <Link to="/search?sort=discussed" className="flex items-center gap-1 text-sm text-accent-400 hover:text-accent-300 transition-colors">
          See All
          <TrendingUp className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {discussedContent.map((item, index) => {
          return (
            <MovieCard
              key={item.id}
              item={item}
              index={index}
              fetchMovieDetails={fetchMovieDetails}
            />
          );
        })}
      </div>
    </section>
  );
}
