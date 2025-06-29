import { Movie } from '../SearchMovie/SearchMovie.types';

export interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
} 