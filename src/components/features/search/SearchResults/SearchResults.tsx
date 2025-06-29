import React, { useState } from 'react';
import Image from 'next/image';
import { SearchResultsProps, SearchResult } from './SearchResults.types';
import { searchResultsStyles } from './SearchResults.styles';

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isLoading = false,
  error,
  onResultClick,
  resultsPerPage = 10,
  showPagination = true
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.ceil(results.length / resultsPerPage);
  const startIndex = (currentPage - 1) * resultsPerPage;
  const endIndex = startIndex + resultsPerPage;
  const currentResults = results.slice(startIndex, endIndex);
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  
  if (isLoading) {
    return (
      <div className={searchResultsStyles.loading}>
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary" />
      </div>
    );
  }
  
  if (error) {
    return <div className={searchResultsStyles.error}>{error}</div>;
  }
  
  if (results.length === 0) {
    return <div className={searchResultsStyles.empty}>No results found</div>;
  }
  
  return (
    <div className={searchResultsStyles.container}>
      <div className={searchResultsStyles.list}>
        {currentResults.map((result) => (
          <div
            key={result.id}
            className={searchResultsStyles.item}
            onClick={() => onResultClick?.(result)}
          >
            <div className={searchResultsStyles.itemContent}>
              {result.image && (
                <div className="relative">
                  <Image
                    src={result.image}
                    alt={result.title}
                    width={64}
                    height={64}
                    className={searchResultsStyles.image}
                  />
                </div>
              )}
              <div className={searchResultsStyles.content}>
                <h3 className={searchResultsStyles.title}>{result.title}</h3>
                <p className={searchResultsStyles.description}>
                  {result.description}
                </p>
                {result.price && (
                  <p className={searchResultsStyles.price}>
                    ${result.price.toFixed(2)}
                  </p>
                )}
                {result.category && (
                  <span className={searchResultsStyles.category}>
                    {result.category}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {showPagination && totalPages > 1 && (
        <div className={searchResultsStyles.pagination}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`${searchResultsStyles.pageButton} ${
                page === currentPage
                  ? searchResultsStyles.activePage
                  : searchResultsStyles.inactivePage
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults; 