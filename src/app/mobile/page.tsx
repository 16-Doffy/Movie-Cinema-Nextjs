"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MobileIndexPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to mobile movie selection page
    router.push("/mobile/movies");
  }, [router]);
  
  return (
    <div className="min-h-screen bg-black flex items-center justify-center overflow-x-hidden">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
        <p className="text-white">Redirecting to movies...</p>
      </div>
    </div>
  );
} 