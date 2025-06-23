import { Suspense } from "react";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";
import {
  EmployeeBookingClient,
  EmployeeBookingHeader,
  EmployeeBookingSteps,
} from "@/components/admin/employee-booking";

type EmployeeBookingStep = (typeof EMPLOYEE_BOOKING_STEPS)[number];

// Server Component - Great for SEO and initial page load
export default async function EmployeeBookingPage() {
  // Server-side data fetching (optional - you can fetch initial movies/products here)
  // const initialMovies = await fetchMovies();
  // const initialProducts = await fetchProducts();

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-red-900/20 text-white p-4">
      <div className="w-full mx-auto space-y-8">
        {/* Server Component - Static header for SEO */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-red-800/10 rounded-2xl blur-xl"></div>
          <div className="relative bg-gray-900/60 backdrop-blur-sm border border-red-900/50 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-100 to-red-200 bg-clip-text text-transparent">
                    Employee Booking System
                  </h1>
                  <div className="flex items-center gap-4 mt-2">
                    <p className="text-gray-300 text-lg">
                      Professional ticket booking assistance for walk-in
                      customers
                    </p>
                  </div>
                  {/* SEO-friendly meta content */}
                  <div className="hidden">
                    <p>
                      Cinema booking system for employees to assist customers
                      with movie ticket purchases, seat selection, and
                      concession orders.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Suspense boundary for better loading experience */}
        <Suspense fallback={<EmployeeBookingLoadingSkeleton />}>
          {/* Client Component handles all interactivity */}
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
