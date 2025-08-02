"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";
import { MovieSearchResult } from "@/components/features/search/SearchMovie";
import { getAllMovies } from "@/api/modules/search";

function useDebounce<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function Searchdialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Use the debounce hook
  const debouncedQuery = useDebounce(query, 300);

  // Thêm phím tắt Escape để đóng dialog
  useHotkeys("cmd+k, ctrl+shift+k", () => {
    setOpen((prev) => !prev);
    return false; // Ngăn chặn hành vi mặc định
  });
  useHotkeys("esc", () => {
    setOpen(false);
    return false;
  });

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const data = await getAllMovies();
        setMovies(data.filter((movie) => movie.is_deleted !== true));
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else setQuery("");
  }, [open]);

  const filtered =
    debouncedQuery.length > 0
      ? movies.filter((movie) =>
          movie.name?.toLowerCase().includes(debouncedQuery.toLowerCase())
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
    <div className="relative flex items-center z-50">
      {/* Nút kính lúp */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="p-2 text-muted-foreground hover:text-primary transition"
          aria-label="Search movies"
        >
          <Search className="w-5 h-5" />
        </button>
      )}

      {/* Khung search */}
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
        <Search className="w-4 h-4 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground text-sm"
        />

        {/* Chỉ hiển thị 1 nút X:
           - Khi có query: hiển thị nút clear
           - Khi không có query: hiển thị nút đóng dialog
        */}
        <button
          type="button"
          onClick={() => (query ? setQuery("") : setOpen(false))}
          className="p-1 text-muted-foreground hover:text-destructive"
          aria-label={query ? "Clear search" : "Close search"}
        >
          <X className="w-4 h-4" />
        </button>
      </form>

      {/* Dropdown gợi ý */}
      {open && (
        <div className="absolute top-full mt-2 w-64 sm:w-80 max-h-60 overflow-y-auto bg-background border border-border rounded-lg shadow-lg animate-fade-in z-[9999] left-0">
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
                    router.push(
                      `/search?q=${encodeURIComponent(movie.name || "")}`
                    );
                    setOpen(false);
                  }}
                  className="px-3 py-2 text-sm hover:bg-primary/10 cursor-pointer"
                >
                  {movie.name}
                </li>
              ))}
            </ul>
          ) : debouncedQuery ? (
            <div className="p-3 text-sm text-center text-muted-foreground">
              No results found for "{debouncedQuery}"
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
