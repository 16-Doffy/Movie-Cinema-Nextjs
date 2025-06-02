import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MovieCard } from "@/components/movies/movie-card";
import { ChevronRight, Calendar, MapPin, Ticket, Star } from "lucide-react";

// Updated FEATURED_MOVIES with publicly available image URLs
const FEATURED_MOVIES = [
  {
    id: 1,
    title: "Interstellar",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    rating: "PG-13",
    genre: "Sci-Fi/Adventure",
    duration: "2h 49m",
    description:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
  },
  {
    id: 2,
    title: "The Dark Knight",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    rating: "PG-13",
    genre: "Action/Crime",
    duration: "2h 32m",
    description:
      "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
  },
  {
    id: 3,
    title: "Inception",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    rating: "PG-13",
    genre: "Action/Sci-Fi",
    duration: "2h 28m",
    description:
      "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
  },
  {
    id: 4,
    title: "Pulp Fiction",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    rating: "R",
    genre: "Crime/Drama",
    duration: "2h 34m",
    description:
      "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
  },
  {
    id: 5,
    title: "The Shawshank Redemption",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    rating: "R",
    genre: "Drama",
    duration: "2h 22m",
    description:
      "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
  },
  {
    id: 6,
    title: "The Godfather",
    posterUrl:
      "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    rating: "R",
    genre: "Crime/Drama",
    duration: "2h 55m",
    description:
      "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
  },
];

export default function Home() {
  // Featured movie (first from the list)
  const featuredMovie = FEATURED_MOVIES[0];
  // Rest of the movies
  const regularMovies = FEATURED_MOVIES.slice(1);

  return (
    <>
      {/* Hero Banner - Enhanced with Overlay and Content */}
      <section className="relative h-[600px] sm:h-[700px] w-full">
        <Image
          src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80"
          alt="Latest movies"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent">
          <div className="container flex flex-col justify-center h-full pb-10 px-4 pt-24">
            <h1 className="text-4xl md:text-6xl font-bold text-white max-w-3xl leading-tight">
              Experience Movies Like Never Before
            </h1>
            <p className="text-lg md:text-xl mt-6 text-white/90 max-w-2xl">
              Immerse yourself in stunning visuals and crystal-clear sound. Book
              your tickets now and enjoy the latest blockbusters in ultimate
              comfort.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Button size="lg" className="px-8">
                Book Now
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20"
              >
                View Movies
              </Button>
            </div>

            {/* Floating features */}
            <div className="hidden md:flex absolute bottom-8 left-0 right-0">
              <div className="container px-4">
                <div className="bg-card/80 backdrop-blur-md border rounded-lg p-6 flex flex-wrap justify-around gap-6">
                  <Feature
                    icon={<Calendar className="h-6 w-6 text-primary" />}
                    title="Easy Booking"
                    description="Reserve your seats in just a few clicks"
                  />
                  <Feature
                    icon={<MapPin className="h-6 w-6 text-primary" />}
                    title="Multiple Locations"
                    description="Find a theater near you"
                  />
                  <Feature
                    icon={<Ticket className="h-6 w-6 text-primary" />}
                    title="Special Offers"
                    description="Exclusive deals and discounts"
                  />
                  <Feature
                    icon={<Star className="h-6 w-6 text-primary" />}
                    title="Premium Experience"
                    description="Luxury seating and state-of-the-art sound"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Now Showing Movies */}
      <section className="py-16">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Now Showing</h2>
              <p className="text-muted-foreground mt-2">
                Catch the latest blockbusters in theaters now
              </p>
            </div>
            <Link
              href="/movies"
              className="group flex items-center text-primary font-medium hover:underline"
            >
              View All
              <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Featured Movie */}
          <div className="mb-10">
            <MovieCard movie={featuredMovie} featured />
          </div>

          {/* Regular Movie Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {regularMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Section */}
      <section className="py-16 bg-muted">
        <div className="container px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">
                Join Our Membership Program
              </h2>
              <p className="mt-4 text-muted-foreground">
                Get exclusive benefits with our premium membership. Enjoy
                discounted tickets, free snacks, priority seating, and much
                more.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Discounted tickets on all shows",
                  "Free popcorn & drink upgrades",
                  "Exclusive previews & premieres",
                  "No booking fees",
                ].map((benefit, i) => (
                  <li key={i} className="flex items-start">
                    <div className="mr-2 h-5 w-5 text-primary mt-0.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a 1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-6">Join Now</Button>
            </div>
            <div className="relative h-[300px] md:h-[400px] rounded-lg overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80"
                alt="Cinema Membership"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      <section className="py-16">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Coming Soon</h2>
              <p className="text-muted-foreground mt-2">
                Get ready for these upcoming releases
              </p>
            </div>
            <Link
              href="/coming-soon"
              className="group flex items-center text-primary font-medium hover:underline"
            >
              View All
              <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {FEATURED_MOVIES.slice(3).map((movie) => (
              <MovieCard
                key={`coming-${movie.id}`}
                movie={{ ...movie, id: `coming-${movie.id}` }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold">
              Stay Updated with New Releases
            </h2>
            <p className="mt-4">
              Subscribe to our newsletter and be the first to know about new
              movies, special screenings, and exclusive offers.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-2 rounded-md bg-primary-foreground text-foreground flex-grow"
              />
              <Button variant="secondary">Subscribe</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// Helper component
function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start space-x-3">
      <div className="shrink-0">{icon}</div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
