'use client';
import MovieDetail from '@/components/features/search/MovieDetail';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function MovieDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  if (typeof id !== 'string') {
    return <div>ID phim không hợp lệ</div>;
  }

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Back Button */}
      <div className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors duration-200 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
            <span className="font-medium">Quay lại</span>
          </button>
        </div>
      </div>
      
      {/* Movie Detail Content */}
      <MovieDetail 
        movieId={id} 
        showCloseButton={true} 
        onClose={handleBack}
      />
    </div>
  );
}
