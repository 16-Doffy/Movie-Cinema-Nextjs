
export interface Movie {
  id: number;
  name: string;

}
export interface SearchResultsProps {
  movies: Movie[];
  query: string;
  loading: boolean;
  error: string | null;
}