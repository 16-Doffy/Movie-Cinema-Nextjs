"use client";

import { ChevronRight, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllMovies } from "@/api/modules/search";
import type { MovieSearchResult } from "@/components/features/search/SearchMovie/SearchMovie.types";
import { ClientOnly } from "@/components/common/ClientOnly";

// Simple movie card for search results
function SearchMovieCard({ movie }: { movie: MovieSearchResult }) {
  return (
    <div className="group cursor-pointer">
      <div className="relative overflow-hidden rounded-lg bg-card shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105">
        <div className="aspect-[3/4] overflow-hidden">
          <img
            src={movie.thumbnail || '/placeholder-movie.jpg'}
            alt={movie.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">{movie.name}</h3>
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span className="flex items-center gap-1">
              ⭐ {movie.rating || 'N/A'}
            </span>
            <span>{movie.duration ? `${movie.duration} phút` : 'N/A'}</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {movie.content || 'Không có mô tả'}
          </p>
          <div className="flex gap-2">
            <Link
              href={`/search/${movie.id}`}
              className="flex-1 text-center px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Chi tiết
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturedMoviesSection() {
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [moviesPerPage, setMoviesPerPage] = useState(4);

  // Responsive movies per page
  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;
    
    const updateMoviesPerPage = () => {
      if (window.innerWidth < 768) {
        setMoviesPerPage(1); // Mobile: 1 movie
      } else if (window.innerWidth < 1024) {
        setMoviesPerPage(2); // Tablet: 2 movies
      } else {
        setMoviesPerPage(4); // Desktop: 4 movies
      }
    };

    updateMoviesPerPage();
    window.addEventListener('resize', updateMoviesPerPage);
    return () => window.removeEventListener('resize', updateMoviesPerPage);
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await getAllMovies();
        // Lọc phim đang chiếu và chỉ lấy 8 phim đầu tiên
        const activeMovies = data.filter(movie => !movie.is_deleted).slice(0, 8);
        setMovies(activeMovies);
      } catch (error) {
        console.error('Lỗi khi tải danh sách phim:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex + moviesPerPage >= movies.length ? 0 : prevIndex + moviesPerPage
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex - moviesPerPage < 0 ? Math.max(0, movies.length - moviesPerPage) : prevIndex - moviesPerPage
    );
  };

  const visibleMovies = movies.slice(currentIndex, currentIndex + moviesPerPage);

  return (
    <ClientOnly fallback={
      <div className="py-16 bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Featured Movies
            </h2>
            <p className="text-muted-foreground text-lg">
              Discover the latest blockbusters and timeless classics
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4 animate-pulse">
                <div className="w-full h-48 bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    }>
      <section className="py-16 bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Featured Movies
            </h2>
            <p className="text-muted-foreground text-lg">
              Discover the latest blockbusters and timeless classics
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-800/50 rounded-xl p-4 animate-pulse">
                  <div className="w-full h-48 bg-gray-700 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {visibleMovies.map((movie) => (
                  <SearchMovieCard key={movie.id} movie={movie} />
                ))}
              </div>

              {movies.length > moviesPerPage && (
                <>
                  <button
                    onClick={prevSlide}
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-primary/20 hover:bg-primary/30 text-primary rounded-full p-2 transition-all duration-300 backdrop-blur-sm"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-primary/20 hover:bg-primary/30 text-primary rounded-full p-2 transition-all duration-300 backdrop-blur-sm"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
          )}

          <div className="text-center mt-8">
            <Link
              href="/search"
              className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105"
            >
              View All Movies
              <ChevronRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </ClientOnly>
  );
}
