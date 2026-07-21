import { useGenres } from '../hooks/useGenres';
import GenreCard from './GenreCard';

export default function GenreSection() {
  const { genreMovies, loading, error, genreNames } = useGenres();

  if (loading) {
    return (
      <div className="px-4 sm:px-6">
        <div className="mb-4 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-white">Browse by Genre</h2>
          <p className="text-sm text-gray-500 mt-0.5">مرور بر اساس ژانر</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 md:gap-4">
          {genreNames.map((_, index) => (
            <div key={index} className="relative rounded-xl md:rounded-2xl overflow-hidden aspect-[4/3] animate-pulse">
              <div className="absolute inset-0 bg-dark-800" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 sm:px-6">
        <div className="mb-4 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-white">Browse by Genre</h2>
          <p className="text-sm text-gray-500 mt-0.5">مرور بر اساس ژانر</p>
        </div>

        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6">
      <div className="mb-4 md:mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-white">Browse by Genre</h2>
        <p className="text-sm text-gray-500 mt-0.5">مرور بر اساس ژانر</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 md:gap-4">
        {genreNames.map((genreName, index) => {
          const genreMovie = genreMovies.find((gm) => gm.genreName === genreName);
          return (
            <GenreCard
              key={genreName}
              genreName={genreName}
              backdropUrl={genreMovie?.backdropUrl || ''}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}
