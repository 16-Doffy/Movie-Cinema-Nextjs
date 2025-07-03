"use client";
import { useState, useEffect, useRef } from "react";
import { SearchBarProps } from "./SearchBar.types";
import styles from "../SearchBar/SearchBar.styles";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

export default function SearchBar({
  initialValue = "",
  onSearchAction,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input khi component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useHotkeys("ctrl+shift+k, cmd+k", () => {
    inputRef.current?.focus();
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchAction(query.trim());
  };

  const handleClear = () => {
    setQuery("");
    onSearchAction("");
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      <div className={styles.body}>
        <Search className={styles.searchIcon} />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm phim..."
          className={styles.input}
        />

        {query && ( //chỉ xuất hiện khi user nhập
          <button
            type="button"
            onClick={handleClear}
            className={styles.buttonIconX}
          >
            <X className={styles.iconX} />
          </button>
        )}
      </div>
      <div className={styles.buttonEnter}>
        <span>Nhấn Enter để tìm kiếm</span>
        <kbd className={styles.kbdBrand}>
          <span className="text-xs">&#9830;TXciné</span>
        </kbd>
      </div>
    </form>
  );
}
