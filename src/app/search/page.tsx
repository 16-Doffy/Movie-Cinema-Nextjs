"use client";
import MovieCard from "@/components/search/MovieCard";
import { fetcher } from "@/lib/api/fetcher";
import { useDebounce } from "@/hooks/core";
import Link from "next/link";
import { useEffect, useState } from "react";
import useSWR from "swr";



interface Movie {
  id: number;
  title: string;
  overview?: string;
  poster_path?: string;
  release_date?: string;
  vote_average?: number;
  [key: string]: unknown;
}

export default function MoviesPage() {
  const [url, setUrl] = useState(
    "https://api.themoviedb.org/3/movie/upcoming?api_key=733d08f3b55d5c3b516692a4f30a1ff7&language=en-US&page=1"
  );
  const [filter, setFilter] = useState("");
  const [showAdult, setShowAdult] = useState(false); // Thêm state cho lọc phim người lớn
  const SearchDebounce = useDebounce(filter, 500);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(e.target.value);
  };

  const toggleAdultContent = () => {
    setShowAdult(!showAdult);
  };

  useEffect(() => {
    if (SearchDebounce) {
      setUrl(
        `https://api.themoviedb.org/3/search/movie?api_key=733d08f3b55d5c3b516692a4f30a1ff7&query=${SearchDebounce}&include_adult=${showAdult}`
      );
    } else {
      setUrl(
        `https://api.themoviedb.org/3/movie/upcoming?api_key=733d08f3b55d5c3b516692a4f30a1ff7&include_adult=${showAdult}`
      );
    }
  }, [SearchDebounce, showAdult]);

  const { data, error } = useSWR(url, fetcher);
  const movies: Movie[] = data?.results || [];
  console.log("data", data);
  // Thêm bộ lọc phía client để tìm kiếm chính xác hơn
  const filteredMovies = movies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(SearchDebounce.toLowerCase()) ||
      (movie.overview &&
        movie.overview.toLowerCase().includes(SearchDebounce.toLowerCase()))
  );

  return (
    <div className="page-container">
      <div className="flex flex-col-2 justify-center gap-20 text-2xl  m-5">
         <Link href="/search" className=" text-pink-500">Movie</Link>
        <Link href="/search/select-movie">Select-Movie</Link>
      </div>

      <div className="flex flex-col items-center gap-4 mb-8 mt-2 der-white">
        <div className="flex w-full max-w-2xl">
          <input
            type="text"
            className="w-full flex rounded-sm p-2 outline-none border border-gray-700 font-sans text-white hover:bg-slate-500 "
            placeholder="Search Movies..."
            onChange={handleSearch}
            value={filter}
          />
          <button
            className="ml-2 p-2 bg-slate-500 text-white rounded"
            onClick={() => document.querySelector("input")?.focus()}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m15.75 15.75-2.489-2.489m0 0a3.375 3.375 0 1 0-4.773-4.773 3.375 3.375 0 0 0 4.774 4.774ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          </button>
        </div>

        <label className="flex items-center gap-2 text-red-500 font-sans text-lg select-none">
          <input
            type="checkbox"
            checked={showAdult}
            onChange={toggleAdultContent}
            className="w-4 h-4"
          />
          Include Adult Content Movie
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-5 py-10">
        {filteredMovies.length > 0 ? (
          filteredMovies.map((item) => (
            <MovieCard 
              key={item.id} 
              item={{
                ...item,
                vote_average: item.vote_average || 0,
                title: item.title || '',
                release_date: item.release_date || '',
                poster_path: item.poster_path || ''
              }} 
            />
          ))
        ) : (
          <p className="col-span-full text-center text-2xl text-red-500 py-10">
            {error ? "Error loading movies" : "No movies found"}
          </p>
        )}
      </div>
    </div>
  );
}
