'use client';

import MovieDetail from '@/components/features/search/MovieDetail';
import { useParams } from 'next/navigation';

export default function MovieDetailPage() {
  const { id } = useParams();

  if (typeof id !== 'string') {
  return <div>ID phim không hợp lệ</div>;
}

  return <MovieDetail movieId={id} />;
}
