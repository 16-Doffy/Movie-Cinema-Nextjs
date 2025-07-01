'use client';
import { SearchResultsProps } from './SearchResults.types';
import MovieCard from '../MovieCard/MovieCard';
import styles from './SearchResults.styles';
import { Loader2 } from 'lucide-react';

const SearchResults = ({ 
  movies = [], 
  query, 
  loading, 
  error, 
}: SearchResultsProps) => {
  if (loading) {
    return (
      <div className={styles.containerLoading}>
        <Loader2 className={styles.loading2} />
        <p className={styles.loadingResult}>Đang tải kết quả...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.containerError}>
        <h3 className={styles.error}>{error}</h3>
        <p className={styles.errorResult}>
          Vui lòng thử lại sau hoặc kiểm tra kết nối mạng
        </p>
      </div>
    );
  }

  return (
    <div className={styles.Container}>
      <h2 className={styles.Containerh2}>
        {query 
          ? `Kết quả tìm kiếm cho "${query}"` 
          : 'Danh sách phim hiện có'}
        <span className={styles.ContainerResult}>
          ({movies.length} kết quả)
        </span>
      </h2>
      
      {movies.length > 0 ? (
        <div className={styles.movieGrid}>
          {movies.map(movie => (
            <MovieCard 
              key={movie.id} 
              movie={movie}
            />
          ))}
        </div>
      ) : query ? (
        <div className={styles.containerNotify}>
          <h3 className={styles.h3}>
            Không tìm thấy phim phù hợp với "{query}"
          </h3>
          <p className={styles.p}>
            Thử với từ khóa khác hoặc kiểm tra chính tả
          </p>
        </div>
      ) : (
        <div className={styles.notifyError}>
          <h3 className={styles.not1}>
            Hiện không có phim nào
          </h3>
          <p className={styles.not2}>
            Vui lòng quay lại sau
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;