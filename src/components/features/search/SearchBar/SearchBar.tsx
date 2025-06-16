import React, { useState, useEffect, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { SearchBarProps } from './SearchBar.types';
import { searchBarStyles } from './SearchBar.styles';
import { SearchIcon, XIcon } from '@heroicons/react/outline';

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  initialQuery = '',
  placeholder = 'Search...',
  isLoading = false,
  minLength = 2,
  debounceTime = 300
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);
  
  const debouncedQuery = useDebounce(query, debounceTime);
  
  const handleSearch = useCallback(() => {
    if (query.length < minLength) {
      setError(`Search query must be at least ${minLength} characters`);
      return;
    }
    setError(null);
    onSearch(query);
  }, [query, minLength, onSearch]);
  
  useEffect(() => {
    if (debouncedQuery) {
      handleSearch();
    }
  }, [debouncedQuery, handleSearch]);
  
  const handleClear = () => {
    setQuery('');
    setError(null);
  };
  
  return (
    <div className={searchBarStyles.container}>
      <div className={searchBarStyles.icon}>
        <SearchIcon className="h-5 w-5" />
      </div>
      
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={searchBarStyles.input}
        disabled={isLoading}
      />
      
      {query && (
        <button
          onClick={handleClear}
          className={searchBarStyles.clearButton}
          disabled={isLoading}
        >
          <XIcon className="h-5 w-5" />
        </button>
      )}
      
      {isLoading && (
        <div className={searchBarStyles.loading}>
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
        </div>
      )}
      
      {error && <p className={searchBarStyles.error}>{error}</p>}
    </div>
  );
};

export default SearchBar; 