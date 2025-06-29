import { Suspense } from "react";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";
import {
  EmployeeBookingClient,
  EmployeeBookingHeader,
  EmployeeBookingSteps,
} from "@/components/admin/employee-booking";
import { movieServerApi } from "@/api/modules/movies-server";
import { productsApi } from "@/api/modules/products";
import { Movie } from "@/api/modules/movies";
import { Product } from "@/api/modules/products";

type EmployeeBookingStep = (typeof EMPLOYEE_BOOKING_STEPS)[number];

// Server Component - Great for SEO and initial page load
export default async function EmployeeBookingPage() {
  // Server-side data fetching for initial movies and products
  let initialMovies: Movie[] = [];
  let initialProducts: Product[] = [];

  try {
    // Fetch movies and products in parallel for better performance
    const [moviesResponse, productsResponse] = await Promise.allSettled([
      movieServerApi.getAllMovies(1, 1000), // Fetch all movies with high limit
      productsApi.getAllProducts(),
    ]);

    if (moviesResponse.status === 'fulfilled') {
      initialMovies = moviesResponse.value;
    } else {
      console.error('Failed to fetch movies:', moviesResponse.reason);
    }

    if (productsResponse.status === 'fulfilled') {
      initialProducts = productsResponse.value;
    } else {
      console.error('Failed to fetch products:', productsResponse.reason);
    }
  } catch (error) {
    console.error('Error fetching initial data:', error);
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-red-900/20 text-white p-4">
      <div className="w-full mx-auto space-y-8">
        {/* Suspense boundary for better loading experience */}
        <Suspense fallback={<EmployeeBookingLoadingSkeleton />}>
          {/* Client Component handles all interactivity with initial data */}
          <EmployeeBookingClient 
            initialMovies={initialMovies}
            initialProducts={initialProducts}
          />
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
