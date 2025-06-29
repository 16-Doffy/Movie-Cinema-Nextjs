export interface Movie {
  id: string;
  title: string;
  poster: string;
  releaseDate: string;
  duration: string;
  genre: string[];
  rating: number;
  description: string;
}

export interface SearchMovieProps {
  onSearch: (query: string) => void;
  onMovieSelect: (movie: Movie) => void;
  isLoading?: boolean;
  error?: string;
} 