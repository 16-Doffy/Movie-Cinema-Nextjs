import Image from "next/image";
import { useState } from "react";
import MovieDetail from "../MovieDetail";
import type { Movie } from "../MovieCard/MovieCard.types";
import styles from '../MovieCard/MovieCard.styles'
interface MovieCardProps {
  movie?: Movie; 
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const [showDetail, setShowDetail] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  if (!movie) return null;

  const validThumbnail =
    movie.thumbnail?.startsWith("http") || movie.thumbnail?.startsWith("/")
      ? movie.thumbnail
      : "/default-movie.jpg";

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

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    const videoId = url.includes("v=")
      ? url.split("v=")[1].split("&")[0]
      : url.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  // Format display text safely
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
console.log(movie)
  return (
    <>
      <div className={styles.containerPage}>
        <div className={styles.containerMovie}>
          <Image
            src={validThumbnail}
            alt={movie.name || "Movie poster"}
            fill
            className="object-cover"
            sizes={styles.image}
          />
          <div className={styles.containerButton}>
            {movie.trailer && (
              <button
                onClick={toggleTrailer}
                className={styles.ButtonTrailer}
              >
                <PlayIcon />
                Trailer
              </button>
            )}
            <button
              onClick={toggleDetail}
              className={styles.ButtonDetails}
            >
              Chi tiết
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <h3 className={styles.nameMovies}>
            {movie.name}
          </h3>

          <div className={styles.body2}>
            <p> <span className={styles.dv}>Diễn viên: </span> {actorsText || "N/A"}</p>
            <p><span className={styles.tl}>Thể loại </span>: {genresText || "N/A"}
            </p>
            <p> <span className={styles.pb}>Phiên bản: </span> {versionsText || "N/A"}</p>
          </div>

          <div className={styles.nadu}>
            {movie.nation && (
              <span className={styles.na}>{movie.nation}</span>
            )}
            {movie.duration && (
              <span className={styles.du}>
                {movie.duration}m
              </span>
            )}
            {movie.from_date && (
              <span className={styles.date}>
                {new Date(movie.from_date).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Movie Detail Modal */}
      {showDetail && (
        <div className={styles.Modal}>
          <div className={styles.Modal1}>
            <button
              onClick={toggleDetail}
              className={styles.Modal2}
            >
              <p className={styles.Modal3}>&times;</p>
            </button>
            <MovieDetail movieId={movie.id.toString()} />
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {showTrailer && movie.trailer && (
        <div className={styles.Trailer}>
          <div className={styles.Trailer1}>
            <button
              onClick={() => setShowTrailer(false)}
              className={styles.Trailer2}
            >
              &times;
            </button>
            <iframe
              className={styles.iframeVideo}
              src={getEmbedUrl(movie.trailer)}
              title={`${movie.name} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
  );
};

const PlayIcon = () => (
  <svg className="w-6 pt-1 h-5 " fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
      clipRule="evenodd"
    />
  </svg>
);

export default MovieCard;
