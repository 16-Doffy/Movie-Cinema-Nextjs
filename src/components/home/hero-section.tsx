import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  MapPin,
  Ticket,
  Star,
  Play,
  Sparkles,
  Film,
  Award,

} from "lucide-react";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-[80vh] w-full overflow-hidden bg-gradient-to-br from-primary/5 via-transparent to-primary/3">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Enhanced Floating Elements with Glass Effects - Hidden on mobile */}
      <div className="hidden md:block absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <Film className="h-16 w-16" />
      </div>
      <div className="hidden md:block absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <Star className="h-12 w-12" />
      </div>
      <div className="hidden lg:block absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <Sparkles className="h-10 w-10" />
      </div>
      <div className="hidden lg:block absolute top-1/2 right-1/4 glass-effect rounded-full p-3 text-primary/20 animate-bubble-float animation-delay-1000">
        <Award className="h-8 w-8" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[70vh] sm:min-h-[80vh] py-12 sm:py-16 lg:py-20">
          {/* Content Section */}
          <div className="space-y-6 sm:space-y-8 animate-fade-in-up text-center lg:text-left">
            <div className="inline-flex items-center glass-effect-strong text-primary px-4 sm:px-6 py-2 sm:py-3 rounded-full text-xs sm:text-sm font-semibold border border-primary/30 shadow-lg hover:shadow-xl transition-all duration-300 animate-bubble-pulse">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Premium Cinema Experience
            </div>

            <div className="space-y-4 sm:space-y-6">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight">
                Experience
                <span className="block text-gradient">Movies Like</span>
                <span className="block text-primary">Never Before</span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Immerse yourself in stunning visuals and crystal-clear sound.
                Book your tickets now and enjoy the latest blockbusters in
                ultimate comfort.
              </p>
            </div>

 <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 justify-center lg:justify-start">
  <Link
    href="/booking"
    className="flex items-center justify-center px-6 sm:px-8 py-3 text-base sm:text-lg rounded-full bg-gradient-to-r from-red-700 to-black text-white transition-all duration-300 hover:scale-105 font-semibold"
  >
    <Ticket className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
    Book Tickets Now
  </Link>

  <Link
    href="/search"
    className="flex items-center justify-center px-6 sm:px-8 py-3 text-base sm:text-lg rounded-full bg-gradient-to-r from-red-700 to-black text-white transition-all duration-300 hover:scale-105 font-semibold"
  >
    <Film className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
    Explore Movies
  </Link>
</div>

            {/* <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border/50">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{SITE_STATS.customers}</div>
                <div className="text-sm text-muted-foreground">
                  Happy Customers
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{SITE_STATS.movies}</div>
                <div className="text-sm text-muted-foreground">Movies</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{SITE_STATS.rating}</div>
                <div className="text-sm text-muted-foreground">Rating</div>
              </div>
            </div> */}
          </div>

          {/* Visual Section */}
          <div className="relative animate-fade-in animation-delay-200 order-first lg:order-last">
            {/* Main Hero Image */}
            <div className="relative">
              <div className="relative h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl group">
                <Image
                  src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80"
                  alt="Premium Cinema Experience"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent"></div>

                {/* Enhanced Floating Feature Cards - Responsive */}
                <div className="absolute top-3 sm:top-6 left-3 sm:left-6 glass-effect-strong rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-xl animate-slide-in-left hover:scale-105 transition-all duration-300">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="h-8 w-8 sm:h-10 sm:w-10 bg-primary/20 rounded-full flex items-center justify-center animate-bubble-pulse">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    </div>
                    <div className="hidden sm:block">
                      <div className="font-semibold text-xs sm:text-sm text-foreground">
                        Easy Booking
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Quick & Simple
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute top-3 sm:top-6 right-3 sm:right-6 glass-effect-strong rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-xl animate-slide-in-right hover:scale-105 transition-all duration-300">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="h-8 w-8 sm:h-10 sm:w-10 bg-primary/20 rounded-full flex items-center justify-center animate-bubble-pulse animation-delay-200">
                      <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    </div>
                    <div className="hidden sm:block">
                      <div className="font-semibold text-xs sm:text-sm text-foreground">
                        Multiple Locations
                      </div>
                      <div className="text-xs text-muted-foreground">
                        City Wide
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-3 sm:bottom-6 left-3 sm:left-6 glass-effect-strong rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-xl animate-slide-in-left animation-delay-400 hover:scale-105 transition-all duration-300">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="h-8 w-8 sm:h-10 sm:w-10 bg-primary/20 rounded-full flex items-center justify-center animate-bubble-pulse animation-delay-400">
                      <Ticket className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    </div>
                    <div className="hidden sm:block">
                      <div className="font-semibold text-xs sm:text-sm text-foreground">
                        Best Prices
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Great Deals
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
