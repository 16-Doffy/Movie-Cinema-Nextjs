"use client";

import { useRouter } from "next/navigation";

export default function TestComboPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-4">🎉 Combo Page Works!</h2>
        <p className="text-gray-400 mb-6">Navigation is working correctly</p>
        <button 
          onClick={() => router.push('/mobile/movies')}
          className="px-6 py-3 bg-red-600 text-white rounded-lg"
        >
          Go Back to Movies
        </button>
      </div>
    </div>
  );
} 