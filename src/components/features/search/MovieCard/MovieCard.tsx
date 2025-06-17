import React from 'react';
import Image from 'next/image';
import { MovieCardProps } from './MovieCard.types';
import { movieCardStyles } from './MovieCard.styles';
import { StarIcon } from '@heroicons/react/24/solid';

const MovieCard: React.FC<MovieCardProps> = ({ movie, onClick }) => {
  return (
    <div
      className={movieCardStyles.container}
      onClick={() => onClick(movie)}
    >
      <Image
        src={movie.poster}
        alt={movie.title}
        width={96}
        height={144}
        className={movieCardStyles.poster}
      />
      <div className={movieCardStyles.content}>
        <h3 className={movieCardStyles.title}>{movie.title}</h3>
        <div className={movieCardStyles.info}>
          <p>{movie.releaseDate} • {movie.duration}</p>
        </div>
        <div className={movieCardStyles.genre}>
          {movie.genre.map((g) => (
            <span key={g} className={movieCardStyles.genreTag}>
              {g}
            </span>
          ))}
        </div>
        <div className={movieCardStyles.rating}>
          <StarIcon className="h-4 w-4 mr-1" />
          <span>{movie.rating.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
};

export default MovieCard; 