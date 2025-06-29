"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import styles from "./SearchMovie.styles";
import SearchBar from "../SearchBar";
import SearchResults from "../SearchResults";

import { fetcher } from "@/api";
import { useDebounce } from "@/hooks";


export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  
  const [allMovies, setAllMovies] = useState<MovieSearchResult[]>([]);
  const [filtered, setFiltered] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(query);
  
  const debouncedSearch = useDebounce(searchInput, 300);

  const filterMovies = useCallback((query: string, movies: MovieSearchResult[]) => {
    if (!query) return movies;
    
    const lowerQuery = query.toLowerCase();
    return movies.filter((movie) => {
      const name = movie.name?.toLowerCase() || "";
      const director = movie.director?.toLowerCase() || "";
      const actors = movie.actors?.join(" ").toLowerCase() || "";
      const genre = movie.genre?.join(" ").toLowerCase() || "";
      
      return (
        name.includes(lowerQuery) || 
        director.includes(lowerQuery) ||
        actors.includes(lowerQuery) ||
        genre.includes(lowerQuery)
      );
    });
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const movies = await getAllMovies();
        setAllMovies(movies);
        setFiltered(filterMovies(query, movies));
      } catch (error) {
        setError("Không thể tải danh sách phim");
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [query, filterMovies]);

  useEffect(() => {
    if (debouncedSearch !== query) {
      router.replace(`/search?q=${encodeURIComponent(debouncedSearch)}`);
    }
  }, [debouncedSearch, query, router]);

  const handleSearch = (query: string) => {
    setSearchInput(query);
  };

  return (
    <div className="flex flex-col p-4 md:p-8 mx-auto bg-background min-h-screen">
      <div className="max-w-4xl w-full mx-auto mb-8">
        <SearchBar 
          initialValue={query}
          onSearch={handleSearch}
        />
      </div>
      
      <SearchResults 
        movies={filtered} 
        query={query} 
        loading={loading} 
        error={error} 
      />
    </div>
  );
}

//  ? `https://api.themoviedb.org/3/search/movie?api_key=733d08f3b55d5c3b516692a4f30a1ff7&query=${encodeURIComponent(debouncedSearchTerm)}&language=vi-VN`
//  : `https://api.themoviedb.org/3/movie/popular?api_key=733d08f3b55d5c3b516692a4f30a1ff7&language=vi-VN&region=VN`;
