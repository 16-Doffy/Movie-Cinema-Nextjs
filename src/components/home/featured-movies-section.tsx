import { MovieCard } from "@/components/movies/movie-card";
// import { FEATURED_MOVIES } from "@/constants";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function FeaturedMoviesSection() {
  // const featuredMovie = FEATURED_MOVIES[0];
  // const regularMovies = FEATURED_MOVIES.slice(1);

  return (
    <section className="py-20 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Featured Movies
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover the latest blockbusters and timeless classics. From
            heart-pounding action to thought-provoking dramas, we have something
            for every movie lover.
          </p>
        </div>

        {/* Featured Movie Spotlight
        <div className="mb-16">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary/10 to-primary/5 p-8 md:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-semibold">
                  ⭐ Featured Movie
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-foreground">
                  {featuredMovie.title}
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {featuredMovie.description}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="bg-muted px-3 py-1 rounded-full">
                    {featuredMovie.rating}
                  </span>
                  <span className="bg-muted px-3 py-1 rounded-full">
                    {featuredMovie.genre}
                  </span>
                  <span className="bg-muted px-3 py-1 rounded-full">
                    {featuredMovie.duration}
                  </span>
                </div>
                <Link
                  href="#"
                  className="inline-flex items-center text-primary hover:text-primary/80 font-semibold group"
                >
                  Book Now
                  <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="relative">
                <MovieCard movie={featuredMovie} featured />
              </div>
            </div>
          </div>
        </div> */}

        {/* Regular Movies Grid
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
          {regularMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div> */}

        {/* View All Movies Button */}
        <div className="text-center mt-12">
          <Link
            href="#"
            className="inline-flex items-center bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold hover:bg-primary/90 transition-colors group"
          >
            View All Movies
            <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
