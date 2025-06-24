"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import styles from "./SearchMovie.styles";
import SearchBar from "../SearchBar";
import SearchResults from "../SearchResults";
import { fetcher } from "@/lib/api/fetcher";
import { useDebounce } from "@/hooks";

export default function SearchMovie() {
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const debouncedSearchTerm = useDebounce(searchTerm, 1000);

  const url = debouncedSearchTerm
    ? `https://api.themoviedb.org/3/search/movie?api_key=733d08f3b55d5c3b516692a4f30a1ff7&query=${debouncedSearchTerm}` //chỉ tìm kiếm theo tiêu đề phim (title) hoặc từ khóa gần đúng trong title.
    : `https://api.themoviedb.org/3/movie/popular?api_key=733d08f3b55d5c3b516692a4f30a1ff7`;

  const { data, error, isLoading } = useSWR(url, fetcher); //fetch trực tiếp api
  const movies = data?.results || [];

  return (
    <div className={styles.container}>
      <div className={styles.searchContainer}>
        <SearchBar initialValue={searchTerm} onSearch={setSearchTerm} />
      </div>

      <SearchResults
        movies={movies}
        query={searchTerm}
        loading={isLoading}
        error={error?.message}
      />
    </div>
  );
}

















//  ? `https://api.themoviedb.org/3/search/movie?api_key=733d08f3b55d5c3b516692a4f30a1ff7&query=${encodeURIComponent(debouncedSearchTerm)}&language=vi-VN`
//  : `https://api.themoviedb.org/3/movie/popular?api_key=733d08f3b55d5c3b516692a4f30a1ff7&language=vi-VN&region=VN`;
