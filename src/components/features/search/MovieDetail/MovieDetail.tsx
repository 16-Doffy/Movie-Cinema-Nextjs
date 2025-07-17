"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getMovieDetails } from "@/api/modules/search";
import type { Movie } from "../MovieCard/MovieCard.types";
import styles from '../MovieDetail/MovieDetail.styles'
const MovieDetail = ({ movieId }: { movieId: string }) => {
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
      <div className={styles.body}>
        <div className={styles.imgHeader}>
          <Image
            src={movie.thumbnail || "/default-movie.jpg"}
            width={300}
            height={450}
            alt={movie.name}
            className={styles.img}
          />
        </div>

        <div className={styles.body2}>
          <h1 className={styles.nameMovie}> {movie.name}</h1>

          <div className={styles.gridBody}>
            <MovieInfoSection
              title="Thông tin phim"
              items={[
                { label: "Đạo diễn", value: movie.director },
                { label: "Diễn viên", value: movie.actors, isList: true },
                { label: "Thể loại", value: movie.gernes, isList: true },
                { label: "Quốc gia", value: movie.nation },
                { label: "Hãng sản xuất", value: movie.production_company },
              ]}
            />

            <MovieInfoSection
              title="Thông tin chiếu"
              items={[
                { label: "Thời lượng", value: `${movie.duration} phút` },
                { label: "Ngày chiếu", value: formatDate(movie.from_date) },
                { label: "Đến ngày", value: formatDate(movie.to_date) },
                {
                  label: "Độ tuổi",
                  value: movie.limited_age ? `${movie.limited_age}+` : "All",
                },
                { label: "Phiên bản", value: movie.versions, isList: true },
              ]}
            />
          </div>
          <div className={styles.containerContent}>
            {movie.content && (
              <div className={styles.headerContent}>
                <h3 className={styles.contentTitle}>Nội dung</h3>
                <p className={styles.contentTitle2}>
                  {movie.content}
                </p>
              </div>
            )}
          </div>
          
          {/* Booking Button */}
          <div className="mt-8 text-center">
            <Link
              href={`/booking/${movie.id}`}
              className="inline-flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors duration-300 shadow-lg hover:shadow-xl"
            >
              🎬 Booking Now
            </Link>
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
    <p>Đang tải thông tin phim...</p>
  </div>
);

const NotFoundState = () => (
  <div className="p-8 text-center text-red-500">
    <p>Không tìm thấy thông tin phim</p>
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
  }>;
}) => (
  <div>
    <h3 className="text-lg font-semibold mb-3">{title}</h3>
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={index} className="flex">
          <span className="font-medium min-w-[120px]">{item.label}:</span>
          <span className="flex-1">
            {item.isList ? (
              <ListItems items={item.value} />
            ) : (
              item.value || "N/A"
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const ListItems = ({
  items,
}: {
  items?: Array<{ id: number; name: string }>;
}) => {
  if (!items || items.length === 0) return <span>N/A</span>;

  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span key={item.id} className="px-2 py-1 rounded text-lg font-sans">
          {item.name}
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
