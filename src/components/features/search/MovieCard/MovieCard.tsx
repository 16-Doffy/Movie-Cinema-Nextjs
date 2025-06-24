import React from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./MovieCard.styles";
import { MovieCardProps } from "./MovieCard.types";

const MovieCard: React.FC<MovieCardProps> = ({
  item,
  //showBookingButton = false,
}) => {
  if (!item) return null;

  const releaseDate = item.release_date
    ? new Date(item.release_date).toLocaleDateString("vi-VN")
    : "Chưa có ngày công chiếu";
  //new Date(item.release_date).getFullYear()

  const voteAverage = item.vote_average
    ? `${Number(item.vote_average).toFixed(1)}/10`
    : "Chưa có đánh giá";

  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        <Image
          src={
            item.poster_path
              ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
              : "/placeholder-movie.jpg"
          }
          alt={item.title || "Không có tiêu đề"}
          width={500}
          height={750}
          className={styles.image}
        />

        <div className={styles.content}>
          {/* Tiêu đề phim */}
          <h2 className="text-lg font-bold truncate">
            {item.title || "Không có tiêu đề"}
          </h2>

          {/* Ngày phát hành */}
          <div className="text-sm text-gray-400">{releaseDate}</div>

          {/* Đánh giá */}
          <div className="flex items-center mt-1">
            {item.vote_average && (
              <>
                <span className={styles.imdb}>IMDb</span>
                <span className="ml-1 text-sm">{voteAverage}</span>
              </>
            )}
          </div>

          {/* Mô tả*/}
          {item.overview && (
            <p className="mt-2 text-sm line-clamp-3">{item.overview}</p>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <Link href={`/search/${item.id}`} className={styles.detailButton}>
          Details
        </Link>

        {/* {showBookingButton && (
          <button className={styles.bookingButton}>Đặt vé</button>
        )} */}
      </div>
    </div>
  );
};

export default MovieCard;
