import { Suspense } from "react";
import { EmployeeBookingClient } from "@/components/admin/employee-booking";
import { Metadata } from "next";

// Metadata for the page
export const metadata: Metadata = {
  title: "Employee Booking | Admin",
  description: "Manage employee bookings, movies, and products.",
};

export default async function EmployeeBookingPage() {
  // Note: Products are now fetched client-side to avoid authentication issues
  // on server-side rendering. This provides better user experience and
  // allows proper error handling.
  
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-red-900/20 text-white p-4">
      <div className="w-full mx-auto space-y-8">
        {/* Suspense boundary for better loading experience */}
        <Suspense fallback={<EmployeeBookingLoadingSkeleton />}>
          {/* Client Component handles all interactivity and data fetching */}
          <EmployeeBookingClient />
        </Suspense>
      </div>
    </div>
  );
}

// Loading skeleton component (Server Component)
function EmployeeBookingLoadingSkeleton() {
  return (
    <div className="space-y-8">
      {/* Progress Steps Skeleton */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3, 4].map((step) => (
          <div key={step} className="flex items-center">
            <div className="w-12 h-12 bg-gray-800/80 rounded-full animate-pulse"></div>
            <div className="ml-3 mr-6 hidden md:block">
              <div className="w-16 h-4 bg-gray-800/80 rounded animate-pulse"></div>
            </div>
            {step < 4 && (
              <div className="w-16 h-1 bg-gray-800/80 rounded-full animate-pulse"></div>
            )}
          </div>
        ))}
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3">
          <div className="p-8 bg-gray-800/80 rounded-2xl">
            <div className="space-y-4">
              <div className="w-32 h-6 bg-gray-700 rounded animate-pulse"></div>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-24 bg-gray-700/50 rounded-xl animate-pulse"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="p-6 bg-gray-800/80 rounded-2xl">
            <div className="w-24 h-6 bg-gray-700 rounded animate-pulse mb-4"></div>
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 bg-gray-700/50 rounded-lg animate-pulse"
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
