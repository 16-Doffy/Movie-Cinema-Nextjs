'use client';
import { Movie } from './SearchResults.types';
import MovieCard from '../MovieCard/MovieCard';
import styles from './SearchResults.styles';

interface SearchResultsProps {
  movies: Movie[];
  query: string;
  loading: boolean;
  error: string | null;
  showBookingButton?: boolean;
}

const SearchResults = ({ 
  movies = [], 
  query, 
  loading, 
  error, 
  showBookingButton = true 
}: SearchResultsProps) => {
  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>
        {query ? `"${query}"` : 'Danh sách phim đang chiếu'}
      </h2>
      
      <div className={styles.movieGrid}>
        {movies?.length > 0 ? (
          movies.map(movie => (
            <MovieCard 
              key={movie.id} 
              item={movie}
              showBookingButton={showBookingButton}
            />
          ))
        ) : (
          <div className={styles.noResults}>
            No movies found {query && ` "${query}"`}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;