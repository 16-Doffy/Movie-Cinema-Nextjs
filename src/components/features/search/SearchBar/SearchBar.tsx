'use client';
import { useState } from 'react';
import { SearchBarProps } from './SearchBar.types';
import styles from "../SearchBar/SearchBar.styles"
export default function SearchBar({ 
  initialValue = '', 
  onSearch 
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  
  if (query.trim().length < 2) {
    return; 
  }
  
  onSearch(query);
};

  return (
<form onSubmit={handleSubmit} className={styles.container}>
  <input
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search movies..."
    className={styles.input}
  />
  <button 
    type="submit" 
    className={styles.button}
  >
    Search
  </button>
</form>

  );
}