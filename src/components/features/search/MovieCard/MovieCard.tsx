import Image from "next/image";
import Link from "next/link";
import styles from '../MovieCard/MovieCard.styles'
interface MovieCardProps {
  movie: {
    id: string | number;
    name: string;
    thumbnail: string;
    duration?: number;
    limited_age?: number;
    from_date?: string;
    to_date?: string;
    nation?: string;
  };
}

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const validThumbnail =
    movie.thumbnail?.startsWith("http") || movie.thumbnail?.startsWith("/")
      ? movie.thumbnail
      : "/default-movie.jpg";

  return (
    <div className={styles.container}>
      <div className={styles.image}>
        <Link href={`/search/${movie.id}`}>
          <Image
            src={validThumbnail}
            alt={movie.name}
            width={240}
            height={260}
            quality={100}
            className="object-cover w-full h-full rounded-lg hover:scale-105"
          />
        </Link>
      </div>

      <div className={styles.contentBody}>
        <h2 className={styles.title}>
          {movie.name}
        </h2>
        {/* {movie.limited_age && (
          <span className="inline-block text-sm text-red-600 font-medium border border-red-600 rounded px-2 py-0.5 w-fit">
            {movie.limited_age}+
          </span>
        )} */}
        {movie.duration && (
          <p className={styles.headertitle}>
            <p className={styles.title2}>
              Duration:
            </p>
            {formatDuration(movie.duration)}
          </p>
        )}
        {movie.from_date && (
          <p className={styles.headertitle}>
            <p className={styles.title2}>
              From:
            </p>
            {movie.from_date}
          </p>
        )}
        {movie.to_date && (
          <p className={styles.headertitle}>
            <p className={styles.title2}>
              To:
            </p>
            {movie.to_date}
          </p>
        )}
        {movie.nation && (
          <p className={styles.headertitle}>
            <p className={styles.title2}>
              Nation:
            </p>
            {movie.nation}
          </p>
        )}
           <Link
        href={`/search/${movie.id}`}
        className={styles.detail}
      >
        Details
      </Link>
      </div>
   
    </div>
  );
};

export default MovieCard;
