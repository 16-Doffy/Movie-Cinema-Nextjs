export interface Movie {
  id: string;
  title: string;
  poster: string;
  rating: number;
  duration: string;
  genre: string[];
  releaseDate: string;
  description: string;
  showtimes: string[];
}

export interface MovieListProps {
  movies: Movie[];
  onMovieSelect: (movie: Movie) => void;
  isLoading?: boolean;
  error?: string;
} 