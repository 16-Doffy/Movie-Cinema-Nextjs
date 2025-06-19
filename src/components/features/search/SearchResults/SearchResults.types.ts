// components/features/search/SearchResults.types.ts
export interface Movie {
  id: number;
  title: string;
  poster_path?: string;
  vote_average?: number;
  release_date?: string;
}
export interface SearchResultsProps {
  movies: Movie[];
  query: string;
  loading: boolean;
  error: string | null;
  showBookingButton?: boolean;
}