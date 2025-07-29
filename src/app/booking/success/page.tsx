"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export default function SuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Redirect to new result page with success status
    const orderId = searchParams.get('orderId');
    const total = searchParams.get('total');
    
    const newUrl = `/booking/result?status=success${orderId ? `&orderId=${orderId}` : ''}${total ? `&total=${total}` : ''}`;
    router.replace(newUrl);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Đang chuyển hướng...</p>
      </div>
    </div>
  );
} 