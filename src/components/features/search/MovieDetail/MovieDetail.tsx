"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { getMovieDetails } from "@/api/modules/search";
import Showtime from "../Showtime";

interface MovieDetailProps {
  movieId: string;
}

const MovieDetail: React.FC<MovieDetailProps> = ({ movieId }) => {
  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!movieId) return;
    getMovieDetails(movieId).then((data) => {
      setMovie(data);
      setLoading(false);
    });
  }, [movieId]);

  const getEmbedUrl = (youtubeUrl: string) => {
    const videoId = youtubeUrl.includes("v=")
      ? youtubeUrl.split("v=")[1].split("&")[0]
      : youtubeUrl.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  if (loading) return <div>Loading...</div>;
  if (!movie) return <div>NO FOUND MOVIE!!!</div>;

  return (
    <>
      <div className="flex flex-col-2 px-4 py-2">
        <Image
          src={movie.thumbnail || "/default-movie.jpg"}
          width={300}
          height={450}
          alt={movie.name}
          className="w-180 h-[700px] object-center"
        />
        <div className="mx-20 text-5xl">
          <h1 className=" font-bold">{movie.name}</h1>
          <p>
            <strong>Đạo diễn:</strong> {movie.director}
          </p>
          <p>
            <strong>Thời lượng:</strong> {movie.duration} phút
          </p>
          <p>
            <strong>Ngày chiếu:</strong> {movie.from_date}
          </p>
        </div>
      </div>
      <div>
        {movie.trailer && (
          <div>
            {/* <h2 className="text-xl font-semibold mt-4 ">Trailer</h2> */}
            <div className="relative pb-[56.25%] h-0 overflow-hidden">
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={getEmbedUrl(movie.trailer)}
                title="Trailer"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* <Showtime movieId={""} movieTitle={""} /> */}
      </div>
    </>
  );
};

export default MovieDetail;
