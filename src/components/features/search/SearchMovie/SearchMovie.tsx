import React, { useState } from 'react';
import { SearchMovieProps, Movie } from './SearchMovie.types';
import { searchMovieStyles } from './SearchMovie.styles';

import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { MagnifyingGlassIcon, StarIcon } from '@heroicons/react/24/outline';
import { Input } from '@/components/ui';

const SearchMovie: React.FC<SearchMovieProps> = ({
  onSearch,
  onMovieSelect,
  isLoading,
  error
}) => {
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className={searchMovieStyles.container}>
      <form onSubmit={handleSearch} className={searchMovieStyles.searchBox}>
        <Input
          type="text"
          placeholder="Search for movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={searchMovieStyles.input}
        />
        <button
          type="submit"
          className={searchMovieStyles.searchIcon}
          disabled={isLoading}
        >
          <MagnifyingGlassIcon className="h-5 w-5" />
        </button>
      </form>

      {isLoading && (
        <div className={searchMovieStyles.loading}>
          <Spinner size="lg" />
        </div>
      )}

      {error && (
        <div className={searchMovieStyles.error}>
          <Alert variant="error" message={error} />
        </div>
      )}

      {!isLoading && !error && (
        <div className={searchMovieStyles.results}>
          {/* Movie results will be rendered here */}
        </div>
      )}
    </div>
  );
};

export default SearchMovie; 