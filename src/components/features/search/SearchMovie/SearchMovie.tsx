/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import { useEffect, useState } from "react";
import { getAllMovies } from "@/api/modules/search";
import { MovieSearchResult } from "./SearchMovie.types";
import MovieCard from "../MovieCard/MovieCard";
import { useDebounce } from "@/hooks";


export default function SearchPage() {
  const [query, setQuery] = useState<string>("");
  const [allMovies, setAllMovies] = useState<MovieSearchResult[]>([]);
  const [filtered, setFiltered] = useState<MovieSearchResult[]>([]);
  const debouncedQuery = useDebounce(query, 1500); 

  useEffect(() => {
    const fetchMovies = async () => {
      const movies = await getAllMovies();
      console.log("All movies from API:", movies);
      setAllMovies(movies);
      setFiltered(movies.slice(0, 15));
    };
    fetchMovies();
  }, []);

  useEffect(() => {
    if (debouncedQuery) {
      handleSearch();
    } else {
      setFiltered(allMovies.slice(0, 15)); // Hiển thị tất cả phim nếu không có truy vấn
    }
    console.log("Debounced Query:", debouncedQuery);
  }, [debouncedQuery, allMovies]);

  const handleSearch = () => {
    const result = allMovies.filter((movie) => {
      const lowerQuery = debouncedQuery.toLowerCase();
      const name = movie.name?.toLowerCase() || "";
      const director = movie.director?.toLowerCase() || "";
      return name.includes(lowerQuery) || director.includes(lowerQuery);
    });

    // Đảo ngược thứ tự các phim
    const sortedResult = result.reverse();
    setFiltered(sortedResult.slice(0, 5));
  };

  return (
    <div className="grid grid-cols-1 p-2 mx-auto bg-slate-900">
      <div className="flex w-full h-auto justify-center">
        <input
          type="text"
          placeholder="Nhập tên phim..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-70 p-1 rounded border text-white border-red-500 hover:bg-slate-900"
        />

        <button onClick={handleSearch}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m15.75 15.75-2.489-2.489m0 0a3.375 3.375 0 1 0-4.773-4.773 3.375 3.375 0 0 0 4.774 4.774ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
        </button>
      </div>
      <h1 className="flex px-8 text-3xl font-sans text-white hover:text-red-500">
        List Film
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4 mt-4 p-2 ">
        {filtered.length > 0 ? (
          filtered.map((movie) => <MovieCard key={movie.id} movie={movie} />)
        ) : (
          <p className="text-center col-span-full text-white text-4xl font-sans bg-red-600 w-100 mx-auto">
            No found movie!!!!
          </p>
        )}
      </div>
    </div>
  );
}