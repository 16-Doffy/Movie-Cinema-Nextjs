"use client";
import { useState, useEffect, useRef } from "react";
import { SearchBarProps } from "./SearchBar.types";
import styles from "../SearchBar/SearchBar.styles";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

export default function SearchBar({
  initialValue = "",
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input khi component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Hotkey để focus vào search input
  useHotkeys("ctrl+k, cmd+k", () => {
    inputRef.current?.focus();
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
          className="w-full pl-10 pr-10 py-3 text-lg rounded-lg border border-input bg-background shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>
      <div className="mt-2 text-sm text-muted-foreground flex items-center justify-between">
        <span>Nhấn Enter để tìm kiếm</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">&#9830;TXciné</span>
        </kbd>
      </div>
    </form>
  );
}