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
          className="absolute top-4 right-4 z-[9999] text-muted-foreground hover:text-primary text-2xl w-12 h-12 flex items-center justify-center rounded-full hover:bg-muted/20 transition-all duration-200 bg-black/70 backdrop-blur-sm border border-border/30 hover:bg-black/90 hover:scale-110 cursor-pointer"
          aria-label="Đóng chi tiết phim"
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
          
      
          <div className="hidden lg:block">
            <div className="grid grid-cols-2 gap-4 mb-4">
           
              <div className="space-y-5 ">
            
                <div className="bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-lg p-3 border border-slate-600/30 backdrop-blur-sm ">
                  <h4 className="text-cyan-400 font-semibold mb-3 text-sm">Information Movie's</h4>
                  <div className="space-y-3">
                 
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-orange-400">⏱️</span>
                        <span className="text-slate-200">{movie.duration ? `${movie.duration}m` : "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-blue-400">📅</span>
                        <span className="text-slate-200">{formatDate(movie.from_date)}</span>
                      </div>
                    </div>
                    
            
                    <div className="border-t border-slate-600/30 my-2"></div>
                    
      
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-slate-300">Nation: </span>
                        <span className="text-slate-100">{movie.nation || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-300">Production-Company": </span>
                        <span className="text-slate-100">{movie.production_company || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-300">Director: </span>
                        <span className="text-slate-100">{movie.director || "N/A"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
   
              <div className="space-y-1">
                {movie.gernes && movie.gernes.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg p-3 border border-slate-600/30 backdrop-blur-sm">
                    <h4 className="text-cyan-400 font-semibold mb-2 text-sm">Gernes</h4>
                    <div className="flex flex-wrap gap-2">
                      {movie.gernes.map((gernes) => (
                        <span key={gernes.id} className="px-3 py-1 bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 rounded-full text-xs border border-orange-500/40 hover:from-orange-500/30 hover:to-red-500/30 hover:scale-105 transition-all duration-300 font-medium">
                          {gernes.genre_name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {movie.versions && movie.versions.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg p-3 border border-slate-600/30 backdrop-blur-sm">
                    <h4 className="text-cyan-400 font-semibold mb-2 text-sm">Version</h4>
                    <div className="flex flex-wrap gap-2">
                      {movie.versions.map((version) => (
                        <span key={version.id} className="px-3 py-1 bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 rounded-full text-xs border border-orange-500/40 hover:from-orange-500/30 hover:to-red-500/30 hover:scale-105 transition-all duration-300 font-medium">
                          {version.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Actors */}
                {movie.actors && movie.actors.length > 0 && (
                  <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg p-3 border border-slate-600/30 backdrop-blur-sm">
                    <h4 className="text-cyan-400 font-semibold mb-2 text-sm">Actors</h4>
                    <div className="flex flex-wrap gap-2">
                      {movie.actors.slice(0, 6).map((actor) => (
                        <Link 
                          key={actor.id}
                          href={`/actorwiki/${actor.id}/${slugify(actor.name)}`}
                          className="px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 rounded-full text-xs border border-blue-500/40 hover:from-blue-500/30 hover:to-purple-500/30 hover:text-blue-200 hover:scale-105 transition-all duration-300 font-medium"
                        >
                          {actor.name}
                        </Link>
                      ))}
                      {movie.actors.length > 6 && (
                        <span className="px-3 py-1 bg-slate-600/20 text-slate-400 rounded-full text-xs border border-slate-500/40 font-medium">
                          +{movie.actors.length - 6} other
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Description Section - Full Width at Bottom */}
             {movie.content && (
               <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg p-4 border border-slate-600/30 backdrop-blur-sm w-full">
                 <h4 className="text-cyan-400 font-semibold mb-3 text-base">📖 Movie description</h4>
                 <div className="text-slate-200 text-sm leading-relaxed space-y-2 max-h-none overflow-visible columns-1 lg:columns-2 gap-6">
                   {movie.content.split('\n').map((paragraph, index) => (
                     paragraph.trim() && (
                       <p key={index} className="text-justify leading-normal break-inside-avoid mb-2">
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
              <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-lg p-4 border border-slate-600/30 backdrop-blur-sm mt-4">
                <h3 className="text-cyan-400 font-semibold mb-3 text-base">📖 Movie description</h3>
                <div className="text-slate-200 text-sm leading-relaxed space-y-3 max-h-none overflow-visible">
                  {movie.content.split('\n').map((paragraph, index) => (
                    paragraph.trim() && (
                      <p key={index} className="text-justify">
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
  <div className="bg-slate-800/30 rounded-xl p-3 sm:p-4 md:p-6 border border-slate-700/30 backdrop-blur-sm">
    <h3 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-blue-400 border-b border-blue-400/30 pb-2">{title}</h3>
    <ul className="space-y-2 sm:space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <span className="font-semibold text-slate-300 min-w-[100px] sm:min-w-[120px] text-xs sm:text-sm md:text-base">{item.label}:</span>
          <span className="flex-1 text-xs sm:text-sm md:text-base">
            {item.isList ? (
              <ListItems items={item.value} isActor={item.isActor} />
            ) : (
              <span className="text-slate-200">{item.value || "N/A"}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const ListItems = ({
  items,
  isActor = false,
}: {
  items?: Array<{ id: number; name: string }>;
  isActor?: boolean;
}) => {
  if (!items || items.length === 0) return <span className="text-slate-400">N/A</span>;

  return (
    <div className="flex flex-wrap gap-1 sm:gap-2">
      {items.map((item) => (
        <span 
          key={item.id} 
          className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
            isActor 
              ? "bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 hover:border-purple-400/50" 
              : "bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 hover:border-blue-400/50"
          }`}
        >
          {isActor ? (
            <Link 
              href={`/actorwiki/${slugify(item.name)}`}
              className="text-purple-300 hover:text-purple-200 transition-colors duration-200"
            >
              {item.name}
            </Link>
          ) : (
            <span className="text-blue-300">{item.name}</span>
          )}
        </span>
      ))}
    </div>
  );
};

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("vi-VN");
};

export default MovieDetail;