"use client";
import { SearchResultsProps } from "./SearchResults.types";
import MovieCard from "../MovieCard/MovieCard";
import styles from "./SearchResults.styles";
import { Loader2, TicketsPlane } from "lucide-react";
import Link from "next/link";

const SearchResults = ({
  movies = [],
  query,
  loading,
  error,
}: SearchResultsProps) => {
  if (loading) {
    return (
      <div className={styles.containerLoading}>
        <Loader2 className={styles.loading2} />
        <p className={styles.loadingResult}>Loading results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.containerError}>
        <h3 className={styles.error}>{error}</h3>
        <p className={styles.errorResult}>
          Please try again or check the network connection
        </p>
      </div>
    );
  }

  return (
    <div className={styles.Container} suppressHydrationWarning>
      <h2 className={styles.Containerh2}>
        {query ? `Result search's for "${query}"` : "Movie information list"}
        <span className={styles.ContainerResult}>
          ({movies.length} results)
        </span>
      </h2>
      <Link href="/booking">
        <span className="text-lg sm:text-xl md:text-2xl text-white font-bold hover:scale-110 inline-flex items-center ease-in-out duration-300 mb-4 sm:mb-6">
          <span className="hidden sm:inline">Booking ticket</span>
          <span className="sm:hidden">Book Now</span>
          <TicketsPlane className="animate-pulse ml-1 sm:ml-2 text-red-500 h-5 w-5 sm:h-6 sm:w-6" />
        </span>
      </Link>

      {movies.length > 0 ? (
        <div className={styles.movieGrid}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : query ? (
        <div className={styles.containerNotify}>
          <h3 className={styles.h3}>
            NOT FOUND MOVIE WITH "{query}"
          </h3>
          <p className={styles.p}>
           Try it with other keywords or check spelling
          </p>
        </div>
      ) : (
        <div className={styles.notifyError}>
          <h3 className={styles.not1}>Now,not movie</h3>
          <p className={styles.not2}>Please come back later</p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
