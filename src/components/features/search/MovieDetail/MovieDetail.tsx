"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { getMovieDetails } from "@/api/modules/search";
import type { Movie } from "../MovieCard/MovieCard.types";
import styles from '../MovieDetail/MovieDetail.styles'
import { slugify } from "@/utils/slugify";

interface MovieDetailProps {
  movieId: string;
  showCloseButton?: boolean;
  onClose?: () => void;
}

const MovieDetail = ({ movieId, showCloseButton = false, onClose }: MovieDetailProps) => {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const data = await getMovieDetails(movieId);
        setMovie(data);
      } catch (error) {
        console.error("Failed to fetch movie details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (movieId) fetchMovie();
  }, [movieId]);

  if (loading) return <LoadingState />;
  if (!movie) return <NotFoundState />;

  return (
    <div className={styles.container}>
      {/* Close Button */}
      {showCloseButton && onClose && (
        <button
          onClick={onClose}
         className={styles.modalCloseButton} 
        >
          <X className="w-6 h-6" />
        </button>
      )}
      
      <div className={styles.body}>
        <div className={styles.imgHeader}>
          {/* Glow effect background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity duration-700"></div>
          
          {/* Image container with reflection */}
          <div className="relative">
            <Image
              src={movie.thumbnail || "/default-movie.jpg"}
              width={300}
              height={450}
              alt={movie.name}
              className={styles.img}
            />
            {/* Reflection effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/10 rounded-2xl pointer-events-none"></div>
          </div>
        </div>

        <div className={styles.body2}>
          <h1 className={styles.nameMovie}> {movie.name}</h1>
          
      
          {/* Desktop/Large Screen Layout */}
          <div className="hidden lg:block">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-5 xl:gap-6 mb-4 lg:mb-6">
           
              <div className="space-y-4 lg:space-y-5">
            
                <div className="bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-lg lg:rounded-xl p-4 lg:p-5 border border-slate-600/30 backdrop-blur-sm hover:border-slate-500/50 transition-all duration-300">
                  <h4 className="text-cyan-400 font-semibold mb-3 lg:mb-4 text-base lg:text-lg flex items-center gap-2">
                    <span className="text-lg">🎬</span>
                    Movie Information
                  </h4>
                  <div className="space-y-3 lg:space-y-4">
                 
                    <div className="space-y-2 lg:space-y-3">
                      <div className="flex items-center gap-3 text-sm lg:text-base">
                        <span className="text-orange-400 text-lg">⏱️</span>
                        <span className="text-slate-200 font-medium">{movie.duration ? `${movie.duration} minutes` : "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm lg:text-base">
                        <span className="text-blue-400 text-lg">📅</span>
                        <span className="text-slate-200 font-medium">{formatDate(movie.from_date)}</span>
                      </div>
                      {movie.to_date && (
                        <div className="flex items-center gap-3 text-sm lg:text-base">
                          <span className="text-red-400 text-lg">📅</span>
                          <span className="text-slate-200 font-medium">Until: {formatDate(movie.to_date)}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="border-t border-slate-600/30 my-3 lg:my-4"></div>
                    
                    <div className="space-y-2 lg:space-y-3 text-sm lg:text-base">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <span className="text-slate-300 font-medium min-w-[120px]">🌍 Nation:</span>
                        <span className="text-slate-100 font-semibold">{movie.nation || "N/A"}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <span className="text-slate-300 font-medium min-w-[120px]">🏢 Studio:</span>
                        <span className="text-slate-100 font-semibold">{movie.production_company || "N/A"}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <span className="text-slate-300 font-medium min-w-[120px]">🎭 Director:</span>
                        <span className="text-slate-100 font-semibold">{movie.director || "N/A"}</span>
                      </div>
                      {movie.limited_age && (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                          <span className="text-slate-300 font-medium min-w-[120px]">🔞 Age Rating:</span>
                          <span className="text-slate-100 font-semibold">{movie.limited_age}+</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
   
              {/* Second Column - Genres, Versions, Actors */}
              <div className="space-y-4 lg:space-y-5">
                {movie.gernes && movie.gernes.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg lg:rounded-xl p-4 lg:p-5 border border-slate-600/30 backdrop-blur-sm hover:border-slate-500/50 transition-all duration-300">
                    <h4 className="text-cyan-400 font-semibold mb-3 lg:mb-4 text-base lg:text-lg flex items-center gap-2">
                      <span className="text-lg">🎭</span>
                      Genres
                    </h4>
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                      {movie.gernes.map((gernes) => (
                        <span key={gernes.id} className="px-3 lg:px-4 py-1.5 lg:py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 rounded-full text-xs lg:text-sm border border-orange-500/40 hover:from-orange-500/30 hover:to-red-500/30 hover:scale-105 transition-all duration-300 font-medium shadow-lg hover:shadow-orange-500/25">
                          {gernes.genre_name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {movie.versions && movie.versions.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg lg:rounded-xl p-4 lg:p-5 border border-slate-600/30 backdrop-blur-sm hover:border-slate-500/50 transition-all duration-300">
                    <h4 className="text-cyan-400 font-semibold mb-3 lg:mb-4 text-base lg:text-lg flex items-center gap-2">
                      <span className="text-lg">🎬</span>
                      Versions
                    </h4>
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                      {movie.versions.map((version) => (
                        <span key={version.id} className="px-3 lg:px-4 py-1.5 lg:py-2 bg-gradient-to-r from-green-500/20 to-teal-500/20 text-green-300 rounded-full text-xs lg:text-sm border border-green-500/40 hover:from-green-500/30 hover:to-teal-500/30 hover:scale-105 transition-all duration-300 font-medium shadow-lg hover:shadow-green-500/25">
                          {version.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Actors */}
                {movie.actors && movie.actors.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg lg:rounded-xl p-4 lg:p-5 border border-slate-600/30 backdrop-blur-sm hover:border-slate-500/50 transition-all duration-300">
                    <h4 className="text-cyan-400 font-semibold mb-3 lg:mb-4 text-base lg:text-lg flex items-center gap-2">
                      <span className="text-lg">⭐</span>
                      Cast
                    </h4>
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                      {movie.actors.slice(0, 8).map((actor) => (
                        <Link 
                          key={actor.id}
                          href={`/actorwiki/${actor.id}/${slugify(actor.name)}`}
                          className="px-3 lg:px-4 py-1.5 lg:py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 rounded-full text-xs lg:text-sm border border-blue-500/40 hover:from-blue-500/30 hover:to-purple-500/30 hover:text-blue-200 hover:scale-105 transition-all duration-300 font-medium shadow-lg hover:shadow-blue-500/25"
                        >
                          {actor.name}
                        </Link>
                      ))}
                      {movie.actors.length > 8 && (
                        <span className="px-3 lg:px-4 py-1.5 lg:py-2 bg-slate-600/20 text-slate-400 rounded-full text-xs lg:text-sm border border-slate-500/40 font-medium">
                          +{movie.actors.length - 8} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Description Section - Full Width at Bottom */}
             {movie.content && (
               <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg lg:rounded-xl p-4 lg:p-6 xl:p-8 border border-slate-600/30 backdrop-blur-sm w-full hover:border-slate-500/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                 <h4 className="text-cyan-400 font-semibold mb-4 lg:mb-6 text-lg lg:text-xl xl:text-2xl flex items-center gap-3">
                   <span className="text-xl lg:text-2xl">📖</span>
                   Movie Description
                 </h4>
                 <div className="text-slate-200 text-sm lg:text-base xl:text-lg leading-relaxed lg:leading-loose space-y-3 lg:space-y-4 max-h-none overflow-visible columns-1 xl:columns-2 gap-8 xl:gap-12">
                   {movie.content.split('\n').map((paragraph, index) => (
                     paragraph.trim() && (
                       <p key={index} className="text-justify leading-normal lg:leading-relaxed break-inside-avoid mb-3 lg:mb-4 first-letter:text-2xl lg:first-letter:text-3xl first-letter:font-bold first-letter:text-cyan-400 first-letter:mr-1">
                         {paragraph.trim()}
                       </p>
                     )
                   ))}
                 </div>
               </div>
             )}
          </div>
          
          {/* Mobile/Tablet Layout */}
          <div className="lg:hidden">
            <div className={styles.gridBody}>
              <MovieInfoSection
                title="🎬 Cast & Crew"
                items={[
                  { label: "🎭 Director", value: movie.director },
                  { 
                    label: "⭐ Actors", 
                    value: movie.actors, 
                    isList: true,
                    isActor: true
                  },
                  { label: "🌍 Country", value: movie.nation },
                  { label: "🏢 Studio", value: movie.production_company },
                ]}
              />

              <MovieInfoSection
                title="📋 Movie Details"
                items={[
                  { label: "⏱️ Duration", value: movie.duration ? `${movie.duration} minutes` : "N/A" },
                  { label: "📅 Release Date", value: formatDate(movie.from_date) },
                  { label: "📅 End Date", value: formatDate(movie.to_date) },
                  {
                    label: "🔞 Age Rating",
                    value: movie.limited_age ? `${movie.limited_age}+` : "All Ages",
                  },
                  { label: "🎥 Versions", value: movie.versions, isList: true },
                ]}
              />
            </div>
          </div>
          {/* Description Section for Mobile/Tablet only */}
          <div className="lg:hidden">
            {movie.content && (
              <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-xl p-4 sm:p-5 md:p-6 border border-slate-600/30 backdrop-blur-sm mt-4 sm:mt-5 md:mt-6 shadow-lg hover:shadow-xl hover:border-slate-500/50 transition-all duration-300">
                <h3 className="text-cyan-400 font-semibold mb-4 sm:mb-5 text-lg sm:text-xl md:text-2xl flex items-center gap-2 sm:gap-3">
                  <span className="text-xl sm:text-2xl">📖</span>
                  Movie Description
                </h3>
                <div className="text-slate-200 text-sm sm:text-base md:text-lg leading-relaxed sm:leading-loose space-y-3 sm:space-y-4 max-h-none overflow-visible">
                  {movie.content.split('\n').map((paragraph, index) => (
                    paragraph.trim() && (
                      <p key={index} className="text-justify leading-normal sm:leading-relaxed first-letter:text-xl sm:first-letter:text-2xl first-letter:font-bold first-letter:text-cyan-400 first-letter:mr-1">
                        {paragraph.trim()}
                      </p>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper components
const LoadingState = () => (
  <div className="p-8 text-center">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
    <p>Loading movies...</p>
  </div>
);

const NotFoundState = () => (
  <div className="p-8 text-center text-red-500">
    <p>NOT FOUND MOVIES</p>
  </div>
);

const MovieInfoSection = ({
  title,
  items,
}: {
  title: string;
  items: Array<{
    label: string;
    value: any;
    isList?: boolean;
    isActor?: boolean;
  }>;
}) => (
  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl lg:rounded-2xl p-4 sm:p-5 md:p-6 lg:p-8 border border-slate-700/40 backdrop-blur-md shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-slate-600/60">
    <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-4 sm:mb-5 md:mb-6 text-cyan-400 border-b border-cyan-400/40 pb-3 lg:pb-4 flex items-center gap-2 lg:gap-3">
      <span className="text-xl sm:text-2xl">{title.includes('Cast') ? '⭐' : title.includes('Details') ? '📋' : '🎬'}</span>
      {title}
    </h3>
    <ul className="space-y-3 sm:space-y-4 lg:space-y-5">
      {items.map((item, index) => (
        <li key={index} className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 lg:gap-6 p-2 sm:p-3 rounded-lg bg-slate-700/20 hover:bg-slate-700/30 transition-all duration-200">
          <span className="font-semibold text-slate-300 min-w-[120px] sm:min-w-[140px] lg:min-w-[160px] text-sm sm:text-base md:text-lg flex items-center gap-2">
            <span className="text-base sm:text-lg">{getEmojiForLabel(item.label)}</span>
            {item.label}:
          </span>
          <span className="flex-1 text-sm sm:text-base md:text-lg">
            {item.isList ? (
              <ListItems items={item.value} isActor={item.isActor} />
            ) : (
              <span className="text-slate-200 font-medium">{item.value || "N/A"}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

// Helper function to get emoji for labels
const getEmojiForLabel = (label: string): string => {
  if (label.includes('Director')) return '🎭';
  if (label.includes('Actors')) return '⭐';
  if (label.includes('Country')) return '🌍';
  if (label.includes('Studio')) return '🏢';
  if (label.includes('Duration')) return '⏱️';
  if (label.includes('Release')) return '📅';
  if (label.includes('End')) return '📅';
  if (label.includes('Age')) return '🔞';
  if (label.includes('Versions')) return '🎬';
  return '📋';
}

const ListItems = ({
  items,
  isActor = false,
}: {
  items?: Array<{ id: number; name: string }>;
  isActor?: boolean;
}) => {
  if (!items || items.length === 0) return <span className="text-slate-400 font-medium">N/A</span>;

  return (
    <div className="flex flex-wrap gap-2 sm:gap-3 lg:gap-4">
      {items.map((item) => (
        <span 
          key={item.id} 
          className={`px-3 sm:px-4 lg:px-5 py-1.5 sm:py-2 lg:py-2.5 rounded-full text-xs sm:text-sm lg:text-base font-medium transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 ${
            isActor 
              ? "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/40 hover:border-purple-400/60 hover:from-purple-600/30 hover:to-pink-600/30 hover:shadow-purple-500/25" 
              : "bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/40 hover:border-blue-400/60 hover:from-blue-600/30 hover:to-cyan-600/30 hover:shadow-blue-500/25"
          }`}
        >
          {isActor ? (
            <Link 
              href={`/actorwiki/${slugify(item.name)}`}
              className="text-purple-300 hover:text-purple-200 transition-colors duration-200 font-semibold"
            >
              {item.name}
            </Link>
          ) : (
            <span className="text-blue-300 font-semibold">{item.name}</span>
          )}
        </span>
      ))}
    </div>
  );
}

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("vi-VN");
};

export default MovieDetail;