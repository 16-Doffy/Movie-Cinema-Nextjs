import Image from "next/image";
import { useState } from "react";
import MovieDetail from "../MovieDetail";
import MovieSchedule from "../MovieSchedule";
import type { Movie } from "../MovieCard/MovieCard.types";
import { useAuth } from "react-oidc-context";
import { useRouter } from "next/navigation";
import styles from "./MovieCard.styles";
import { X } from "lucide-react";

interface MovieCardProps {
  movie?: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const [showDetail, setShowDetail] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  if (!movie) return null;

  const validThumbnail =
    movie.thumbnail?.startsWith("http") || movie.thumbnail?.startsWith("/")
      ? movie.thumbnail
      : "/placeholder-movie.png";

  const toggleDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDetail(!showDetail);
    setShowTrailer(false);
  };

  const toggleTrailer = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!movie.trailer) return;
    setShowTrailer(!showTrailer);
    setShowDetail(false);
  };

  const handleBookingClick = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setShowSchedule(true);
  };

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    const videoId = url.includes("v=")
      ? url.split("v=")[1].split("&")[0]
      : url.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const formatListText = (
    items: Array<{ name?: string; genre_name?: string }> | undefined,
    maxItems: number
  ) => {
    if (!items || items.length === 0) return "N/A";

    return (
      items
        .slice(0, maxItems)
        .map((item) => {
          return item.name || item.genre_name || "";
        })
        .filter(Boolean)
        .join(", ") + (items.length > maxItems ? "..." : "")
    );
  };

  const actorsText = formatListText(movie.actors, 2);
  const genresText = formatListText(movie.gernes, 2);
  const versionsText = movie.versions?.[0]?.name || "N/A";

  return (
    <>
      <div className={styles.movieCard}>
        {/* Poster Section */}
        <div className={styles.posterContainer}>
          <Image
            src={validThumbnail}
            alt={movie.name || "Movie poster"}
            fill
            className={styles.posterImage}
            sizes={styles.posterImageSizes}
            priority={false}
          />

          {/* Gradient Overlay */}
          <div className={styles.gradientOverlay} />

          {/* Age Rating Badge */}
          {movie.limited_age && (
            <div className={styles.ageRatingContainer}>
              <span className={styles.ageRatingBadge}>
                {movie.limited_age}+
              </span>
            </div>
          )}

          {/* Action Buttons Overlay - Hidden on mobile, shown on hover for desktop */}
          <div className={styles.actionButtonsOverlay}>
            {movie.trailer && (
              <button onClick={toggleTrailer} className={styles.trailerButton}>
                <PlayIcon />
                <span className={styles.buttonTextDesktop}>Trailer</span>
              </button>
            )}
            <button onClick={toggleDetail} className={styles.detailButton}>
              <span className={styles.buttonTextDesktop}>Details</span>
              <span className={styles.buttonTextMobile}>Info</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className={styles.contentContainer}>
          {/* Movie Title */}
          <h3 className={styles.movieTitle}>{movie.name}</h3>

          {/* Movie Info */}
          <div className={styles.movieInfoContainer}>
            <div className={styles.movieInfoRow}>
              <span className={styles.movieInfoLabel}>Gernes:</span>
              <span className={styles.movieInfoValuePrimary}>{genresText}</span>
            </div>

            <div className={styles.movieInfoRow}>
              <span className={styles.movieInfoLabel}>Duration:</span>
              <span className={styles.movieInfoValue}>
                {movie.duration ? `${movie.duration}m` : "N/A"}
              </span>
            </div>

            <div className={styles.movieInfoRow}>
              <span className={styles.movieInfoLabel}>Movie day:</span>
              <span className={styles.movieInfoValue}>
                {movie.from_date
                  ? new Date(movie.from_date).toLocaleDateString("vi-VN")
                  : "N/A"}
              </span>
            </div>
          </div>

          {/* Tags */}
          <div className={styles.tagsContainer}>
            {movie.nation && (
              <span className={styles.tagNation}>{movie.nation}</span>
            )}
            {versionsText !== "N/A" && (
              <span className={styles.tagVersion}>{versionsText}</span>
            )}
          </div>

          {/* Mobile Action Buttons - Visible on mobile */}
          <div className={styles.mobileButtonsContainer}>
            {movie.trailer && (
              <button
                onClick={toggleTrailer}
                className={styles.mobileTrailerButton}
              >
                Trailer
              </button>
            )}
            <button
              onClick={toggleDetail}
              className={styles.mobileDetailButton}
            >
              Details
            </button>
          </div>

          {/* Main Action Button */}
          <button
            onClick={handleBookingClick}
            className={styles.mainActionButton}
          >
            Booking Now
          </button>
        </div>
      </div>

      {/* Movie Detail Modal */}
      {showDetail && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContainer}>
            <button
              onClick={toggleDetail}
              className="fixed z-[9999] flex items-center justify-center  backdrop-blur-sm  text-white hover:text-pink-500  transition-all duration-300   hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400/50 cursor-pointer
    w-10 h-10 top-2 right-1
    sm:w-30 sm:h-30 sm:top-1 sm:right-1 
    lg:w-10 lg:h-10 lg:top-1 lg:right-1"
              aria-label="Close movie details"
            >
              <X
                className="
                
    w-5 h-5
    sm:w-30 sm:h-30 
    lg:w-4 lg:h-4"
              />
            </button>
            <MovieDetail movieId={movie.id.toString()} />
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {showTrailer && movie.trailer && (
        <div className={styles.trailerModalOverlay}>
          <div className={styles.trailerModalContainer}>
            <button
              onClick={() => setShowTrailer(false)}
              className="fixed z-[9999] flex items-center justify-center  backdrop-blur-sm  text-white hover:text-pink-500  transition-all duration-300   hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400/50 cursor-pointer
    w-10 h-10 top-3 right-3
    sm:w-10 sm:h-10 sm:top-4 sm:right-4 sm:hover:text-pink-600
    lg:w-10 lg:h-10 lg:top-2 lg:right-2 hover:animate-spin"
              aria-label="Close movie details"
            >
              <X
                className="
      w-14 h-14 
   sm:w-14 sm:h-14 sm:hover:text-pink-600
    lg:w-14 lg:h-14"
              />
            </button>
            <iframe
              src={getEmbedUrl(movie.trailer)}
              className={styles.trailerIframe}
              allowFullScreen
              title={`${movie.name} Trailer`}
            />
          </div>
        </div>
      )}

      {/* Movie Schedule Modal */}
      {showSchedule && (
        <MovieSchedule movie={movie} onClose={() => setShowSchedule(false)} />
      )}
    </>
  );
};

const PlayIcon = () => (
  <svg className={styles.playIcon} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
      clipRule="evenodd"
    />
  </svg>
);

export default MovieCard;
