import Image from "next/image";
import { useState } from "react";
import MovieDetail from "../MovieDetail";
import type { Movie } from "../MovieCard/MovieCard.types";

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
    items: Array<{ name: string }> | undefined,
    maxItems: number
  ) => {
    if (!items || items.length === 0) return "N/A";
    return (
      items
        .slice(0, maxItems)
        .map((item) => item.name)
        .join(", ") + (items.length > maxItems ? "..." : "")
    );
  };

  const actorsText = formatListText(movie.actors, 2);
  const genresText = formatListText(movie.gernes, 2);
  const versionsText = movie.versions?.[0]?.name || "N/A";

  return (
    <>
      <div className="group relative rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
        <div className="relative aspect-[9/13]">
          <Image
            src={validThumbnail}
            alt={movie.name || "Movie poster"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
            {movie.trailer && (
              <button
                onClick={toggleTrailer}
                className="flex items-center gap-2 bg-white/90 hover:bg-white text-black px-4 py-2 rounded-full transition-all"
              >
                <PlayIcon />
                Trailer
              </button>
            )}
            <button
              onClick={toggleDetail}
              className="bg-primary/90 hover:bg-primary text-white px-4 py-2 rounded-full transition-all"
            >
              Chi tiết
            </button>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-bold text-2xl mb-2 text-pink-400">
            {movie.name}
          </h3>

          <div className="text-xl text-red-300-600 space-y-1 mb-3 ">
            <p> <span className="bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text">Diễn viên: </span> {actorsText || "N/A"}</p>
            <p><span className="bg-gradient-to-b font-sans from-red-700 to-white text-transparent bg-clip-text">Thể loại </span>: {genresText || "Đa thể loại"}
            </p>
            <p> <span className="bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text">Phiên bản: </span> {versionsText || "N/A"}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-md ">
            {movie.nation && (
              <span className=" px-2 py-1 rounded border">{movie.nation}</span>
            )}
            {movie.duration && (
              <span className="border  px-2 py-1 rounded ">
                {movie.duration}m
              </span>
            )}
            {movie.from_date && (
              <span className=" borderpx-2 py-1 rounded border">
                {new Date(movie.from_date).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Movie Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={toggleDetail}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl z-10"
            >
              &times;
            </button>
            <MovieDetail movieId={movie.id.toString()} />
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {showTrailer && movie.trailer && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden">
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 text-2xl z-10"
            >
              &times;
            </button>
            <iframe
              className="absolute inset-0 w-full h-full"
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
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
      clipRule="evenodd"
    />
  </svg>
);

export default MovieCard;
