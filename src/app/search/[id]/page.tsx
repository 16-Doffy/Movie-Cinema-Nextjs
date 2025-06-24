'use client';
import MovieDetail from '@/components/features/search/MovieDetail';
import { useParams } from 'next/navigation';


export default function MovieDetailPage() {
  const { id } = useParams();
  return <MovieDetail movieId={String(id)} />;
  
}