export interface SearchBarProps {
  /**
   * Callback when search is submitted
   */
  onSearch: (query: string) => void;
  
  /**
   * Initial search query
   */
  initialQuery?: string;
  
  /**
   * Placeholder text
   */
  placeholder?: string;
  
  /**
   * Whether the search bar is in loading state
   */
  isLoading?: boolean;
  
  /**
   * Minimum length of search query
   */
  minLength?: number;
  
  /**
   * Debounce time in milliseconds
   */
  debounceTime?: number;
} 