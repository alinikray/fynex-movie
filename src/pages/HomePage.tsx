import { useState, useEffect, useMemo } from 'react';
import HeroBanner from '../components/HeroBanner';
import type { HeroSlide } from '../components/HeroBanner';
import ContentRow from '../components/ContentRow';
import GenreSection from '../components/GenreSection';
import ContinueWatching from '../components/ContinueWatching';
import TrendingClipsRow from '../components/TrendingClipsRow';
import DiscoverSection from '../components/DiscoverSection';
import RecommendedRow from '../components/RecommendedRow';
import MostDiscussed from '../components/MostDiscussed';
import CinematicLoader from '../components/CinematicLoader';
import { supabase } from '../lib/supabase';
import { mapDbSeriesToSeries } from '../lib/mappers';
import { useTrendingMovies, usePopularMovies, useTopRatedMovies, usePopularSeries } from '../hooks/useTmdb';
import { mapTmdbSeriesListItemToSeries } from '../mappers/tmdbMappers';
import { Movie, Series } from '../types';
import type { Series as DbSeries, Genre } from '../lib/database.types';

export default function HomePage() {
  const trending = useTrendingMovies('week');
  const popular = usePopularMovies();
  const topRated = useTopRatedMovies();
  const popularSeriesTmdb = usePopularSeries();

  const [catalogLoading, setCatalogLoading] = useState(true);
  const [popularSeries, setPopularSeries] = useState<Series[]>([]);
  const [allSeries, setAllSeries] = useState<Series[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setCatalogLoading(true);
      try {
        const [seriesRes, genresRes] = await Promise.all([
          supabase.from('series').select('*').order('imdb_rating', { ascending: false }).limit(30),
          supabase.from('genres').select('*').order('name'),
        ]);

        if (seriesRes.error) throw seriesRes.error;
        if (genresRes.error) throw genresRes.error;

        const dbSeries = (seriesRes.data || []) as DbSeries[];
        const dbGenres = (genresRes.data || []) as Genre[];

        const seriesGenreMap: Record<string, Genre[]> = {};
        if (dbSeries.length > 0) {
          const { data: sgLinks, error: sgError } = await supabase
            .from('series_genres')
            .select('series_id, genre_id')
            .in('series_id', dbSeries.map((s) => s.id));

          if (sgError) throw sgError;

          if (sgLinks) {
            for (const link of sgLinks) {
              if (!seriesGenreMap[link.series_id]) seriesGenreMap[link.series_id] = [];
              const g = dbGenres.find((gg) => gg.id === link.genre_id);
              if (g) seriesGenreMap[link.series_id].push(g);
            }
          }
        }

        if (cancelled) return;

        const mappedSeries = dbSeries.map((s) =>
          mapDbSeriesToSeries(s, seriesGenreMap[s.id] || []),
        );

        setAllSeries(mappedSeries);
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load catalog data:', err);
        }
      } finally {
        if (cancelled) setCatalogLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Map TMDb series to Series type for Popular Series
  useEffect(() => {
    if (popularSeriesTmdb.data.results.length > 0) {
      const mapped = popularSeriesTmdb.data.results
        .slice(0, 12)
        .map(mapTmdbSeriesListItemToSeries);
      setPopularSeries(mapped);
    }
  }, [popularSeriesTmdb.data]);

  const heroSlides = useMemo((): HeroSlide[] => {
    const heroPool: (Movie | Series)[] = [
      ...trending.data.filter((m) => m.backdrop).slice(0, 3),
      ...popularSeries.filter((s) => s.backdrop).slice(0, 2),
    ];

    const BADGE_SEQUENCE: HeroSlide['badge'][] = [
      'trending',
      'editors-pick',
      'most-discussed',
      'new-release',
      'featured',
    ];

    const slides: HeroSlide[] = heroPool.slice(0, 5).map((content, i) => ({
      content,
      badge: BADGE_SEQUENCE[i % BADGE_SEQUENCE.length],
    }));

    if (slides.length > 0) return slides;

    const fallback = popular.data.filter((m) => m.backdrop).slice(0, 1);
    return fallback.map((content) => ({ content, badge: 'featured' as const }));
  }, [trending.data, popular.data, popularSeries]);

  const loading = trending.loading || popular.loading || topRated.loading || catalogLoading || popularSeriesTmdb.loading;

  if (loading) return <CinematicLoader />;

  const tmdbError = trending.error ?? popular.error ?? topRated.error;

  return (
    <div className="pb-16">
      {tmdbError && (
        <div className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          Some movie data could not be loaded. Showing available content.
        </div>
      )}

      <HeroBanner slides={heroSlides.length > 0 ? heroSlides : undefined} />

      <div className="max-w-[1800px] mx-auto px-6 sm:px-8">
        <div className="mt-8 md:mt-12 space-y-10 md:space-y-16">
          <TrendingClipsRow />
          <ContinueWatching />
          <MostDiscussed />

          <ContentRow title="Popular Movies" titlePersian="فیلم‌های محبوب" items={popular.data} type="movie" />
          <ContentRow title="Trending This Week" titlePersian="ترند این هفته" items={trending.data} type="movie" />
          <ContentRow title="Popular Series" titlePersian="سریال‌های محبوب" items={popularSeries} type="series" />
          <GenreSection />
          <DiscoverSection />
          <RecommendedRow />
          <ContentRow title="Top Rated Movies" titlePersian="برترین فیلم‌ها" items={topRated.data} type="movie" />
          <ContentRow title="All Series" titlePersian="همه سریال‌ها" items={allSeries} type="series" />
        </div>
      </div>
    </div>
  );
}
