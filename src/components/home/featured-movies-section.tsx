"use client";

import { MovieCard } from "@/components/movies/movie-card";
import { ChevronRight, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllMovies } from "@/api/modules/search";
import type { MovieSearchResult } from "@/components/features/search/SearchMovie/SearchMovie.types";

export function FeaturedMoviesSection() {
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [moviesPerPage, setMoviesPerPage] = useState(4);

  // Responsive movies per page
  useEffect(() => {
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

  return (
    <section className="py-20 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Top Movies Now Showing
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover the latest blockbusters and timeless classics. From
            heart-pounding action to thought-provoking dramas, we have something
            for every movie lover.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        )}

        {/* Movies Carousel */}
        {!loading && movies.length > 0 && (
          <div className="relative mb-12">
            {/* Navigation Buttons - Hidden on mobile */}
             <button
               onClick={() => setCurrentIndex(Math.max(0, currentIndex - moviesPerPage))}
               disabled={currentIndex === 0}
               className="absolute left-2 md:left-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 md:p-3 rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
             >
               <ChevronLeft className="w-4 h-4 md:w-6 md:h-6" />
             </button>
             
             <button
               onClick={() => setCurrentIndex(Math.min(movies.length - moviesPerPage, currentIndex + moviesPerPage))}
               disabled={currentIndex >= movies.length - moviesPerPage}
               className="absolute right-2 md:right-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 md:p-3 rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
             >
               <ChevronRight className="w-4 h-4 md:w-6 md:h-6" />
             </button>

            {/* Movies Container */}
             <div className="overflow-hidden mx-4 md:mx-12">
              <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${(currentIndex * 100) / moviesPerPage}%)` }}
              >
                {movies.map((movie) => (
                   <div key={movie.id} className={`${moviesPerPage === 1 ? 'w-full' : moviesPerPage === 2 ? 'w-1/2' : 'w-1/4'} flex-shrink-0 px-3`}>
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
                            <Link
                              href={`/booking/${movie.id}`}
                              className="flex-1 text-center px-3 py-2 border border-border rounded-md text-sm font-medium hover:bg-muted transition-colors"
                            >
                              Đặt vé
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dots Indicator */}
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: Math.ceil(movies.length / moviesPerPage) }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index * moviesPerPage)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    Math.floor(currentIndex / moviesPerPage) === index
                      ? 'bg-primary'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* No Movies State */}
        {!loading && movies.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">Hiện tại chưa có phim nào đang chiếu.</p>
          </div>
        )}

        {/* View All Movies Button */}
        <div className="text-center mt-12">
          <Link
            href="/search"
            className="inline-flex items-center bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold hover:bg-primary/90 transition-colors group"
          >
            View All Movies
            <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
