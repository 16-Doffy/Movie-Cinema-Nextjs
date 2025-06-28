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
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Đang tải kết quả...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
        <h3 className="text-lg font-medium text-destructive">{error}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Vui lòng thử lại sau hoặc kiểm tra kết nối mạng
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6">
        {query 
          ? `Kết quả tìm kiếm cho "${query}"` 
          : 'Danh sách phim hiện có'}
        <span className="text-muted-foreground ml-2">
          ({movies.length} kết quả)
        </span>
      </h2>
      
      {movies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {movies.map(movie => (
            <MovieCard 
              key={movie.id} 
              movie={movie}
            />
          ))}
        </div>
      ) : query ? (
        <div className="text-center py-12">
          <h3 className="text-xl font-medium mb-2">
            Không tìm thấy phim phù hợp với "{query}"
          </h3>
          <p className="text-muted-foreground">
            Thử với từ khóa khác hoặc kiểm tra chính tả
          </p>
        </div>
      ) : (
        <div className="text-center py-12">
          <h3 className="text-xl font-medium mb-2">
            Hiện không có phim nào
          </h3>
          <p className="text-muted-foreground">
            Vui lòng quay lại sau
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;