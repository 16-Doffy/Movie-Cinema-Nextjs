"use client";

import { useAuth } from "react-oidc-context";
import { useEffect } from "react";
import { UserBookingFlow } from "@/components/features/booking";
import { EmployeeBookingMovie, EmployeeBookingProduct } from "@/api/types";

interface BookingPageClientProps {
  initialMovies: EmployeeBookingMovie[];
  initialProducts: EmployeeBookingProduct[];
}

export function BookingPageClient({
  initialMovies,
  initialProducts,
}: BookingPageClientProps) {
  const auth = useAuth();

  
  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      auth.signinRedirect();
    }
  }, [auth.isLoading, auth.isAuthenticated, auth.signinRedirect]);

  if (auth.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <UserBookingFlow
      initialMovies={initialMovies}
      initialProducts={initialProducts}
    />
  );
}
