"use client";

import { ChevronRight, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllMovies } from "@/api/modules/search";
import type { MovieSearchResult } from "@/components/features/search/SearchMovie/SearchMovie.types";
import { ClientOnly } from "@/components/common/ClientOnly";
import MovieDetail from "@/components/features/search/MovieDetail";
import MovieSchedule from "@/components/features/search/MovieSchedule/MovieSchedule";
import { useAuth } from "react-oidc-context";

// Enhanced movie card with trailer, details, and booking buttons
function SearchMovieCard({ movie, onModalChange }: { movie: MovieSearchResult; onModalChange?: (isOpen: boolean) => void }) {
  const [showDetail, setShowDetail] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const { user } = useAuth();
  
  const validThumbnail = movie.thumbnail?.startsWith("http") || movie.thumbnail?.startsWith("/")
    ? movie.thumbnail
    : "/placeholder-movie.png";

  const toggleDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newShowDetail = !showDetail;
    setShowDetail(newShowDetail);
    setShowTrailer(false);
    onModalChange?.(newShowDetail);
  };

  const toggleTrailer = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!movie.trailer) return;
    const newShowTrailer = !showTrailer;
    setShowTrailer(newShowTrailer);
    setShowDetail(false);
    onModalChange?.(newShowTrailer);
  };

  const handleBookingClick = () => {
    if (!user) {
      window.location.href = "/register";
      return;
    }
    setShowSchedule(true);
    onModalChange?.(true);
  };

  const handleScheduleClose = () => {
    setShowSchedule(false);
    onModalChange?.(false);
  };

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    const videoId = url.includes("v=")
      ? url.split("v=")[1].split("&")[0]
      : url.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const PlayIcon = () => (
    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
        clipRule="evenodd"
      />
    </svg>
  );

  return (
    <>
      <div className="group relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden shadow-md sm:shadow-lg lg:shadow-xl hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02] animate-fade-in">
        {/* Poster Section */}
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={validThumbnail}
            alt={movie.name || "Movie poster"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 sm:group-hover:scale-110"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 sm:from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Age Rating Badge */}
          {movie.limited_age && (
            <div className="absolute top-1 left-1 sm:top-2 sm:left-2">
              <span className="bg-yellow-400 text-black px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs sm:text-sm font-bold">
                {movie.limited_age}+
              </span>
            </div>
          )}

          {/* Action Buttons Overlay - Hidden on mobile, shown on hover for desktop */}
          <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 sm:group-hover:opacity-100 transition-all duration-300 pointer-events-none sm:pointer-events-auto">
            {movie.trailer && (
              <button 
                onClick={toggleTrailer} 
                className="bg-primary/90 hover:bg-primary text-primary-foreground px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full text-xs sm:text-sm flex items-center gap-1 transition-all duration-200 backdrop-blur-sm border border-primary/30 shadow-lg hover:shadow-primary/25"
              >
                <PlayIcon />
                <span className="hidden sm:inline">Trailer</span>
              </button>
            )}
            <button 
              onClick={toggleDetail} 
              className="bg-card/90 hover:bg-card text-foreground px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full text-xs sm:text-sm transition-all duration-200 backdrop-blur-sm border border-border/50 shadow-lg hover:shadow-xl"
            >
              <span className="hidden sm:inline">Details</span>
              <span className="sm:hidden">Info</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-2 sm:p-3 lg:p-4 xl:p-6 space-y-2 sm:space-y-3 lg:space-y-4">
          {/* Movie Title */}
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-bold text-foreground mb-1 sm:mb-2 lg:mb-3 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] lg:min-h-[3.5rem] group-hover:text-primary transition-colors duration-300">
            {movie.name}
          </h3>

          {/* Movie Info */}
          <div className="space-y-1 sm:space-y-1.5 lg:space-y-2 text-xs sm:text-sm">
            <div className="flex items-start gap-1 sm:gap-2">
              <span className="font-medium text-muted-foreground min-w-[50px] sm:min-w-[60px] lg:min-w-[80px] text-xs sm:text-sm flex-shrink-0">Genre:</span> 
              <span className="text-foreground text-xs sm:text-sm">
                {movie.gernes && movie.gernes.length > 0 
                  ? movie.gernes.slice(0, 2).map(g => g.genre_name).join(", ")
                  : "N/A"
                }
              </span>
            </div>
            
            <div className="flex items-start gap-1 sm:gap-2">
              <span className="font-medium text-muted-foreground min-w-[50px] sm:min-w-[60px] lg:min-w-[80px] text-xs sm:text-sm flex-shrink-0">Duration:</span> 
              <span className="text-foreground text-xs sm:text-sm">{movie.duration ? `${movie.duration} min` : "N/A"}</span>
            </div>
            
            <div className="flex items-start gap-1 sm:gap-2">
              <span className="font-medium text-muted-foreground min-w-[50px] sm:min-w-[60px] lg:min-w-[80px] text-xs sm:text-sm flex-shrink-0">Release:</span> 
              <span className="text-foreground text-xs sm:text-sm">
                {movie.from_date 
                  ? new Date(movie.from_date).toLocaleDateString('vi-VN')
                  : "N/A"
                }
              </span>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1 sm:space-y-1.5">
            {/* Version Tags Row */}
            {movie.versions && movie.versions.length > 0 && (
              <div className="flex flex-wrap gap-1 sm:gap-1.5 lg:gap-2">
                {movie.versions.slice(0, 2).map((version, index) => (
                  <span key={version.id} className="bg-primary/20 text-primary px-1.5 py-0.5 sm:px-2 sm:py-0.5 lg:px-3 lg:py-1 rounded-full text-xs border border-primary/30 font-medium">
                    {version.name}
                  </span>
                ))}
              </div>
            )}
            
            {/* Nation Tags Row */}
            {movie.nation && (
              <div className="flex flex-wrap gap-1 sm:gap-1.5 lg:gap-2">
                <span className="bg-muted/50 text-muted-foreground px-1.5 py-0.5 sm:px-2 sm:py-0.5 lg:px-3 lg:py-1 rounded-full text-xs border border-border/30">
                  {movie.nation}
                </span>
              </div>
            )}
          </div>
          
          {/* Mobile Action Buttons - Visible on mobile */}
          <div className="flex gap-1.5 sm:gap-2 sm:hidden">
            {movie.trailer && (
              <button 
                onClick={toggleTrailer} 
                className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary px-2 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border border-primary/30"
              >
                Trailer
              </button>
            )}
            <button 
              onClick={toggleDetail} 
              className="flex-1 bg-muted/50 hover:bg-muted text-foreground px-2 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border border-border/30"
            >
              Details
            </button>
          </div>
          
          {/* Main Action Button */}
          <button
            onClick={handleBookingClick}
            className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground py-2 sm:py-2.5 lg:py-3 px-3 sm:px-4 lg:px-6 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm lg:text-base transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-primary/25 transform hover:scale-[1.01] sm:hover:scale-[1.02] border border-primary/30 backdrop-blur-sm"
          >
            BUY TICKETS
          </button>
        </div>
      </div>

      {/* Movie Detail Modal */}
       {showDetail && (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-1 sm:p-2 lg:p-4">
           <div className="bg-card/95 backdrop-blur-xl rounded-lg sm:rounded-xl lg:rounded-2xl max-w-full sm:max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] lg:max-h-[70vh] overflow-y-auto relative border border-border/50 shadow-2xl mx-1 sm:mx-2 lg:mx-0">
             <button 
               onClick={toggleDetail} 
               className="absolute top-1 right-1 sm:top-2 sm:right-2 lg:top-4 lg:right-4 text-muted-foreground hover:text-primary text-lg sm:text-xl lg:text-2xl z-[9999] w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full hover:bg-muted/20 transition-all duration-200 bg-black/70 backdrop-blur-sm border border-border/30 hover:bg-black/90 hover:scale-110 cursor-pointer"
             >
               ×
             </button>
             <MovieDetail movieId={movie.id.toString()} />
           </div>
         </div>
       )}

      {/* Trailer Modal */}
      {showTrailer && movie.trailer && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-1 sm:p-2 lg:p-4">
          <div className="relative w-full max-w-full sm:max-w-4xl aspect-video bg-black rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden border border-border/30 shadow-2xl mx-1 sm:mx-2 lg:mx-0">
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-1 right-1 sm:top-2 sm:right-2 lg:top-4 lg:right-4 text-white hover:text-primary text-lg sm:text-xl lg:text-2xl z-[9999] w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full hover:bg-black/50 transition-all duration-200 bg-black/70 backdrop-blur-sm border border-border/30 hover:bg-black/90 hover:scale-110 cursor-pointer"
            >
              ×
            </button>
            <iframe
              src={getEmbedUrl(movie.trailer)}
              className="absolute inset-0 w-full h-full"
              allowFullScreen
              title={`${movie.name} Trailer`}
            />
          </div>
        </div>
      )}

      {/* Movie Schedule Modal */}
      {showSchedule && (
        <MovieSchedule
          movie={movie as any}
          onClose={handleScheduleClose}
        />
      )}
    </>
  );
}

export function FeaturedMoviesSection() {
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [moviesPerPage, setMoviesPerPage] = useState(4);
  const [isAutoPlaying] = useState(true);
  const [hasOpenModal, setHasOpenModal] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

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
        // Filter active movies and get first 8 movies
        const activeMovies = data.filter(movie => !movie.is_deleted).slice(0, 8);
        setMovies(activeMovies);
      } catch (error) {
        console.error('Error loading movie list:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || loading || movies.length <= moviesPerPage || hasOpenModal) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex + moviesPerPage >= movies.length ? 0 : prevIndex + moviesPerPage
      );
    }, 10000); // Change slide every 10 seconds

    return () => clearInterval(interval);
  }, [isAutoPlaying, loading, movies.length, moviesPerPage, hasOpenModal]);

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

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex * moviesPerPage);
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && movies.length > moviesPerPage) {
      nextSlide();
    }
    if (isRightSwipe && movies.length > moviesPerPage) {
      prevSlide();
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movies.length, moviesPerPage]);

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
      <section className="py-12 sm:py-16 bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">
              Featured Movies
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Discover the latest blockbusters and timeless classics
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-800/50 rounded-xl p-3 sm:p-4 animate-pulse">
                  <div className="w-full h-40 sm:h-48 bg-gray-700 rounded-lg mb-3 sm:mb-4"></div>
                  <div className="h-3 sm:h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-2 sm:h-3 bg-gray-700 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative">
              <div 
                className="overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 transition-transform duration-500 ease-in-out">
                  {visibleMovies.map((movie) => (
                    <SearchMovieCard key={movie.id} movie={movie} onModalChange={setHasOpenModal} />
                  ))}
                </div>
              </div>

              {movies.length > moviesPerPage && (
                <>
                  {/* Navigation Buttons */}
                  <button
                    onClick={prevSlide}
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-2 sm:-translate-x-4 bg-primary/20 hover:bg-primary/30 text-primary rounded-full p-2 sm:p-3 transition-all duration-300 backdrop-blur-sm border border-primary/20 shadow-lg hover:shadow-xl hover:scale-110 z-10"
                    aria-label="Previous movies"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-2 sm:translate-x-4 bg-primary/20 hover:bg-primary/30 text-primary rounded-full p-2 sm:p-3 transition-all duration-300 backdrop-blur-sm border border-primary/20 shadow-lg hover:shadow-xl hover:scale-110 z-10"
                    aria-label="Next movies"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
                  </button>

                  {/* Slide Indicators */}
                  <div className="flex justify-center mt-6 sm:mt-8 space-x-2">
                    {Array.from({ length: Math.ceil(movies.length / moviesPerPage) }).map((_, index) => (
                      <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                          Math.floor(currentIndex / moviesPerPage) === index
                            ? 'bg-primary scale-125 shadow-lg'
                            : 'bg-primary/30 hover:bg-primary/50'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                      />
                    ))}
                  </div>


                </>
              )}
            </div>
          )}

          <div className="text-center mt-6 sm:mt-8">
            <Link
              href="/search"
              className="inline-flex items-center px-5 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
            >
              View All Movies
              <ChevronRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
          </div>
        </div>
      </section>
    </ClientOnly>
  );
}
