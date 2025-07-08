"use client";
import { useState, useEffect, useRef } from "react";
import { SearchBarProps } from "./SearchBar.types";
import styles from "../SearchBar/SearchBar.styles";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

export default function SearchBar({
  initialValue = "",
  onSearchAction,
  instantSearch = false,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useHotkeys("ctrl+shift+k, cmd+k", () => {
    inputRef.current?.focus();
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instantSearch) { // Chỉ submit khi không phải instant search
      onSearchAction(query.trim());
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (instantSearch) { // Gọi search ngay khi thay đổi nếu là instant search
      onSearchAction(value.trim());
    }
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
          onChange={handleChange} // Sử dụng handleChange mới
          placeholder="Tìm kiếm phim..."
          className={styles.input}
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className={styles.buttonIconX}
          >
            <X className={styles.iconX} />
          </button>
        )}
      </div>
      {/* {!instantSearch && ( // Chỉ hiển thị khi không phải instant search
        <div className={styles.buttonEnter}>
          <span>Nhấn Enter để tìm kiếm</span>
          <kbd className={styles.kbdBrand}>
            <span className="text-xs">&#9830;TXciné</span>
          </kbd>
        </div>
      )} */}
    </form>
  );
}