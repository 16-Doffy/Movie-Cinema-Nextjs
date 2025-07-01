import { MovieManagementClient } from "./MovieManagementClient";
import { movieServerApi } from "@/api/modules/movies-server";
import { Metadata } from "next";
// Server Component - fetches data on the server
export const metadata: Metadata = {
  title: "Movies Management | Admin",
  description: "Manage movies, genres, actors, and versions.",
};
export default async function AdminMoviesPage() {
  try {
    // Fetch initial data on the server (public endpoints only)
    const [moviesData, genresData, actorsData] = await Promise.all([
      movieServerApi.getAllMovies(1, 1000), // Fetch all movies with high limit
      movieServerApi.getAllGenres(),
      movieServerApi.getAllActors(),
    ]);

    // Filter active data
    const activeGenres = genresData.filter((genre) => !genre.is_deleted);
    const activeActors = actorsData.filter((actor) => !actor.is_deleted);

    // Versions require authentication, so we'll fetch them on the client-side
    const activeVersions: any[] = [];

    return (
      <div className="container mx-auto px-4 py-8">
        <MovieManagementClient
          initialMovies={moviesData}
          initialGenres={activeGenres}
          initialActors={activeActors}
          initialVersions={activeVersions}
        />
      </div>
    );
  } catch (error) {
    // Error boundary for server-side errors
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
              <h2 className="text-xl font-semibold text-red-200 mb-2">
                Failed to Load Movies
              </h2>
              <p className="text-red-300">
                {error instanceof Error
                  ? error.message
                  : "An unexpected error occurred"}
              </p>
              <p className="text-red-400 text-sm mt-2">
                Please refresh the page or contact support if the issue
                persists.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
