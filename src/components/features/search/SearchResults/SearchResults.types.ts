
export interface Movie {
  id: number;
  name: string;
is_deleted:boolean;
}
export interface SearchResultsProps {
  movies: Movie[];
  query: string;
  loading: boolean;
  error: string | null;
  
}