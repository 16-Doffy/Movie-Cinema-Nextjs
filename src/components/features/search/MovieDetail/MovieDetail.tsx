// search/MovieDetail/index.tsx
"use client";
import { useParams } from "next/navigation";
import { useState,  } from "react";
//import { fetcher } from "@/lib/api/fetcher";
import Image from "next/image";
import { Movie, Cast, Video } from "./MovieDetail.types";
import styles from "./MovieDetail.styles";
import Showtime from "../Showtime";

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [cast, setCast] = useState<Cast[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect(() => {
  //   if (id) {
  //     const fetchData = async () => {
  //       try {
  //         setLoading(true);

  //         const movieData = await fetcher(
  //           `https://api.themoviedb.org/3/movie/${id}?api_key=733d08f3b55d5c3b516692a4f30a1ff7&page=2`
  //         );
  //         setMovie(movieData);

  //         const creditsData = await fetcher(
  //           `https://api.themoviedb.org/3/movie/${id}/credits?api_key=733d08f3b55d5c3b516692a4f30a1ff7`
  //         );
  //         setCast(creditsData.cast || []);

  //         const videosData = await fetcher(
  //           `https://api.themoviedb.org/3/movie/${id}/videos?api_key=733d08f3b55d5c3b516692a4f30a1ff7`
  //         );
  //         setVideos(videosData.results || []);
  //       } catch (err) {
  //         setError("Failed to load movie details");
  //         console.error(err);
  //       } finally {
  //         setLoading(false);
  //       }
  //     };

  //     fetchData();
  //   }
  // }, [id]);

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.error}>Error: {error}</div>;
  if (!movie) return <div className={styles.notFound}>No movie found</div>;

  return (
    <div className={styles.container}>
      <div className={styles.backdropContainer}>
        <div className={styles.backdropOverlay}></div>
        <div className={styles.backdropImage}>
          <Image
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt={movie.title}
            layout="fill"
            objectFit="cover"
          />
        </div>
      </div>

      {/* Main content */}
      <div className={styles.mainContent}>
        {/* Poster */}
        <div className={styles.posterContainer}>
          <Image
            src={`https://image.tmdb.org/t/p/original${movie.poster_path}`}
            alt={movie.title}
            width={500}
            height={750}
            className={styles.posterImage}
          />
        </div>

        {/* Title */}
        <h1 className={styles.title}>{movie.title}</h1>

        {/* Genres */}
        {movie.genres.length > 0 && (
          <div className={styles.genresContainer}>
            {movie.genres.map((item) => (
              <span key={item.id} className={styles.genreItem}>
                {item.name}
              </span>
            ))}
          </div>
        )}

        {/* Overview */}
        <p className={styles.overview}>{movie.overview}</p>

        {/* Cast section */}
        {cast.length > 0 && (
          <div className={styles.castSection}>
            <h2 className={styles.sectionTitle}>Casts</h2>
            <div className={styles.castGrid}>
              {cast.slice(0, 4).map((item) => (
                <div className={styles.castItem} key={item.id}>
                  {item.profile_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/original${item.profile_path}`}
                      alt={item.name}
                      width={200}
                      height={300}
                      className={styles.castImage}
                    />
                  ) : (
                    <div className={styles.castPlaceholder}>
                      <span>No Image</span>
                    </div>
                  )}
                  <h3 className={styles.castName}>{item.name}</h3>
                  <p className={styles.castCharacter}>{item.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Videos section */}
        {videos.length > 0 && (
          <div className={styles.videosSection}>
            <div className={styles.videoContainer}>
              {videos.slice(0, 1).map((item) => (
                <div key={item.id} className={styles.videoWrapper}>
                  <h3 className={styles.videoTitle}>{item.name}</h3>
                  <div className={styles.videoAspect}>
                    <iframe
                      width="100%"
                      height="500"
                      src={`https://www.youtube.com/embed/${item.key}`}
                      title={item.name}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className={styles.videoIframe}
                    ></iframe>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="mt-12">
        <Showtime movieId={movie.id} movieTitle={movie.title} />
      </div>
    </div>
  );
};

export default MovieDetail;
