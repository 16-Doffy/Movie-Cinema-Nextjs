import React from 'react';
import { MovieListProps, Movie } from './MovieList.types';
import { movieListStyles } from './MovieList.styles';
import { StarIcon, ClockIcon, CalendarIcon } from '@heroicons/react/24/solid';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';

const MovieList: React.FC<MovieListProps> = ({
  movies,
  onMovieSelect,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={movieListStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={movieListStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  if (!movies.length) {
    return (
      <div className={movieListStyles.empty}>
        <p>No movies found</p>
      </div>
    );
  }

  return (
    <div className={movieListStyles.container}>
      {movies.map((movie) => (
        <div
          key={movie.id}
          className={movieListStyles.movie}
          onClick={() => onMovieSelect(movie)}
        >
          <img
            src={movie.poster}
            alt={movie.title}
            className={movieListStyles.poster}
          />
          <div className={movieListStyles.content}>
            <h3 className={movieListStyles.title}>{movie.title}</h3>
            <div className={movieListStyles.info}>
              <div className={movieListStyles.infoItem}>
                <StarIcon className={movieListStyles.ratingIcon} />
                <span>{movie.rating.toFixed(1)}</span>
              </div>
              <div className={movieListStyles.infoItem}>
                <ClockIcon className="h-4 w-4 mr-1" />
                <span>{movie.duration}</span>
              </div>
              <div className={movieListStyles.infoItem}>
                <CalendarIcon className="h-4 w-4 mr-1" />
                <span>{movie.releaseDate}</span>
              </div>
            </div>
            <div className={movieListStyles.genre}>
              {movie.genre.map((g) => (
                <span key={g} className={movieListStyles.genreTag}>
                  {g}
                </span>
              ))}
            </div>
            <div className={movieListStyles.showtimes}>
              <div className={movieListStyles.showtimeList}>
                {movie.showtimes.map((time) => (
                  <span key={time} className={movieListStyles.showtime}>
                    {time}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MovieList; 