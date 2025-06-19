'use client';
import { useState } from 'react';
import { SearchBarProps } from './SearchBar.types';

export default function SearchBar({ 
  initialValue = '', 
  onSearch 
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="flex">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search movies..."
        className="flex-1 p-2 border rounded-l"
      />
      <button 
        type="submit" 
        className="bg-blue-500 text-white px-4 py-2 rounded-r"
      >
        Search
      </button>
    </form>
  );
}