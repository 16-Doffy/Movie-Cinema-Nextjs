"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";
import { getAllMovies } from "@/api/modules/search";
import { MovieSearchResult } from "@/components/features/search/SearchMovie";

export default function Searchdialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  /* ⌘/Ctrl + K mở ô search */
  useHotkeys("cmd+k, ctrl+k", () => setOpen((prev) => !prev));

  /* Load danh sách phim khi component mount */
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const data = await getAllMovies();
        setMovies(data.filter(movie => movie.is_deleted !== true));
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  /* focus khi open */
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else setQuery("");
  }, [open]);

  const filtered = query.length > 0
    ? movies.filter(movie => 
        movie.name?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setOpen(false);
    }
  };

  return (
    <div className="relative flex items-center">
      {/* Nút kính lúp – ẩn đi khi ô input mở */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="p-2 text-muted-foreground hover:text-primary transition"
        >
          <Search className="w-5 h-5" />
        </button>
      )}

      {/* Khung input trượt ra bên trái */}
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 border bg-background rounded-full pl-3 pr-1 transition-all duration-300 overflow-hidden
          ${
            open
              ? "w-64 sm:w-80 opacity-100"
              : "w-0 opacity-0 pointer-events-none"
          }
        `}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground text-sm"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="p-1 text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="p-1 text-muted-foreground hover:text-destructive"
        >
          <X className="w-4 h-4" />
        </button>
      </form>

      {/* Dropdown gợi ý */}
      {open && (
        <div className="absolute top-full mt-2 w-64 sm:w-80 max-h-60 overflow-y-auto bg-background border border-border rounded-lg shadow-lg animate-fade-in z-20">
          {loading ? (
            <div className="p-3 text-sm text-center text-muted-foreground">
              Loading...
            </div>
          ) : filtered.length > 0 ? (
            <ul>
              {filtered.map((movie) => (
                <li
                  key={movie.id}
                  onClick={() => {
                    router.push(`/search?q=${encodeURIComponent(movie.name || "")}`);
                    setOpen(false);
                  }}
                  className="px-3 py-2 text-sm hover:bg-primary/10 cursor-pointer"
                >
                  {movie.name}
                </li>
              ))}
            </ul>
          ) : query ? (
            <div className="p-3 text-sm text-center text-muted-foreground">
              No results found for "{query}"
            </div>
          ) : (
            <div className="p-3 text-sm text-center text-muted-foreground">
              Start typing to search movies
            </div>
          )}
        </div>
      )}
    </div>
  );
}