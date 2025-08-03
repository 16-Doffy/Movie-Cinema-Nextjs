import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { movieServerApi } from "@/api/modules/movies-server";
import { productsServerApi } from "@/api/modules/products-server";
import { UserBookingFlow } from "@/components/features/booking";
import { EmployeeBookingMovie, EmployeeBookingProduct } from "@/api/types";
import LoginRequiredPage from "@/components/common/LoginRequiredPage";

// Force dynamic rendering
export const dynamic = "force-dynamic";

// Helper: Map Movie (API) -> EmployeeBookingMovie (logic booking)
function mapMovieToEmployeeBookingMovie(movie: any): EmployeeBookingMovie {
  return {
    id: movie.id,
    name: movie.name,
    duration: movie.duration,
    thumbnail: movie.thumbnail,
    description: movie.content || movie.description || "",
    from_date: movie.from_date ? new Date(movie.from_date) : new Date(),
    to_date: movie.to_date ? new Date(movie.to_date) : new Date(),
  };
}

// Helper: Map Product (API) -> EmployeeBookingProduct (logic booking)
function mapProductToEmployeeBookingProduct(
  product: any
): EmployeeBookingProduct {
  return {
    id: product.id,
    name: product.name,
    price: String(product.price),
    category: product.category,
    type: product.type,
    discount: product.discount ?? null,
  };
}

// Server Component - Great for SEO and initial page load
export default async function BookingPage({
  searchParams,
}: {
  searchParams: { movieId?: string };
}) {
  // Lấy cookies đúng chuẩn Next.js mới
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) {
    return <LoginRequiredPage />;
  }
  
  // Lấy movieId từ URL parameters
  const movieId = searchParams.movieId;
  // Server-side data fetching for initial movies and products
  let initialMovies: any[] = [];
  let initialProducts: any[] = [];

  try {
    // Fetch movies and products in parallel for better performance
    const [moviesResponse, productsResponse] = await Promise.allSettled([
      movieServerApi.getAllMovies(), // Fetch all movies
      productsServerApi.getAllUser(token), // Use server-side API with token
    ]);

    if (
      moviesResponse.status === "fulfilled" &&
      Array.isArray(moviesResponse.value)
    ) {
      initialMovies = moviesResponse.value;
    } else {
      console.warn(
        "Failed to fetch movies:",
        moviesResponse.status === "rejected"
          ? moviesResponse.reason
          : "Unknown error"
      );
    }

    if (
      productsResponse.status === "fulfilled" &&
      Array.isArray(productsResponse.value)
    ) {
      initialProducts = productsResponse.value;
    } else {
      console.warn(
        "Failed to fetch products from server, will use client-side fallback"
      );
      // Set empty products array as fallback - client will fetch them
      initialProducts = [];
    }
  } catch (error) {
    console.error("Error fetching initial data:", error);
    // Set empty arrays as fallback
    initialMovies = [];
    initialProducts = [];
  }

  // Map Movie[] to EmployeeBookingMovie[]
  const mappedMovies: EmployeeBookingMovie[] = Array.isArray(initialMovies)
    ? initialMovies.map(mapMovieToEmployeeBookingMovie)
    : [];

  // Map Product[] to EmployeeBookingProduct[]
  const mappedProducts: EmployeeBookingProduct[] = Array.isArray(
    initialProducts
  )
    ? initialProducts.map(mapProductToEmployeeBookingProduct)
    : [];

  return (
    <UserBookingFlow
      initialMovies={mappedMovies}
      initialProducts={mappedProducts}
      preSelectedMovieId={movieId}
    />
  );
}

// Loading skeleton component (Server Component)
function UserBookingLoadingSkeleton() {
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
