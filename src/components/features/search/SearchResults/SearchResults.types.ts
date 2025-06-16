export interface SearchResult {
  id: string;
  title: string;
  description: string;
  image?: string;
  price?: number;
  category?: string;
  [key: string]: any;
}

export interface SearchResultsProps {
  /**
   * Array of search results
   */
  results: SearchResult[];
  
  /**
   * Whether the results are loading
   */
  isLoading?: boolean;
  
  /**
   * Error message to display
   */
  error?: string;
  
  /**
   * Callback when a result is clicked
   */
  onResultClick?: (result: SearchResult) => void;
  
  /**
   * Number of results per page
   */
  resultsPerPage?: number;
  
  /**
   * Whether to show pagination
   */
  showPagination?: boolean;
} 