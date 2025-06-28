"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { getMovieDetails } from "@/api/modules/search";
import type { Movie } from "../MovieCard/MovieCard.types";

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
    <div className="p-6 bg-gradient-to-r to-slate-500 from-white ">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-shrink-0">
          <Image
            src={movie.thumbnail || "/default-movie.jpg"}
            width={300}
            height={450}
            alt={movie.name}
            className="rounded-lg shadow-md"
          />
        </div>
        
        <div className="flex-1 text-black">
          <h1 className="text-3xl font-bold mb-4 ">{movie.name}</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 text-xl">
            <MovieInfoSection
              title="Thông tin phim"
              items={[
                { label: "Đạo diễn", value: movie.director },
                { label: "Diễn viên", value: movie.actors, isList: true },
                { label: "Thể loại", value: movie.gernes, isList: true },
                { label: "Quốc gia", value: movie.nation },
                { label: "Hãng sản xuất", value: movie.production_company }
              ]}
            />
            
            <MovieInfoSection 
              title="Thông tin chiếu"
              items={[
                { label: "Thời lượng", value: `${movie.duration} phút` },
                { label: "Ngày chiếu", value: formatDate(movie.from_date) },
                { label: "Đến ngày", value: formatDate(movie.to_date) },
                { label: "Độ tuổi", value: movie.limited_age ? `${movie.limited_age}+` : "All" },
                { label: "Phiên bản", value: movie.versions, isList: true }
              ]}
            />
          </div>

          {movie.content && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2 k">Nội dung</h3>
              <p className=" text-lg font-sans text-red-600">{movie.content}</p>
            </div>
          )}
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
  items 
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

const ListItems = ({ items }: { items?: Array<{ id: number; name: string }> }) => {
  if (!items || items.length === 0) return <span>N/A</span>;
  
  return (
    <div className="flex flex-wrap gap-1">
      {items.map(item => (
        <span key={item.id} className="bg-gray-100 px-2 py-1 rounded text-sm">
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