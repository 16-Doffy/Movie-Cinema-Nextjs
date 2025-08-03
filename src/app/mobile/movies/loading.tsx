import { Film } from "lucide-react";

export default function MobileMoviesLoading() {
  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <div className="w-5 h-5 bg-gray-800 rounded-full animate-pulse"></div>
        <h1 className="w-32 h-5 bg-gray-800 rounded animate-pulse"></h1>
        <div className="w-5"></div>
      </div>

      <div className="pt-20 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
        <div className="w-40 h-6 bg-gray-800 rounded animate-pulse mb-2"></div>
        <div className="w-64 h-4 bg-gray-800 rounded animate-pulse"></div>
      </div>
    </div>
  );
} 