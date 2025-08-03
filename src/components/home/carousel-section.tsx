"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CarouselSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonLink: string;
}

const carouselSlides: CarouselSlide[] = [
  {
    id: 1,
    title: "Premium Cinema Experience",
    subtitle: "IMAX & Dolby Atmos Technology",
    description: "Immerse yourself in the world of cinema with IMAX technology and Dolby Atmos sound. Every frame comes to life on our screens.",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    buttonText: "Book Tickets Now",
    buttonLink: "/booking"
  },
  {
    id: 2,
    title: "Latest Blockbuster Movies",
    subtitle: "Now Showing This Week",
    description: "Discover the latest blockbuster movies with exceptional picture and sound quality that will captivate your senses.",
    image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    buttonText: "Explore Movies",
    buttonLink: "/search"
  }
];

export function CarouselSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToSlide = (index: number) => {
    if (isTransitioning || index === currentSlide) return;
    setIsAutoPlaying(false);
    
    const slideToTarget = (targetIndex: number) => {
      if (currentSlide === targetIndex) {
        setIsTransitioning(false);
        setTimeout(() => setIsAutoPlaying(true), 2000);
        return;
      }
      
      setIsTransitioning(true);
      const direction = targetIndex > currentSlide ? 1 : -1;
      setCurrentSlide(prev => prev + direction);
      
      setTimeout(() => {
        setIsTransitioning(false);
        setTimeout(() => slideToTarget(targetIndex), 100);
      }, 800);
    };
    
    slideToTarget(index);
  };

  const goToPrevious = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
    setIsAutoPlaying(false);
    setTimeout(() => {
      setIsTransitioning(false);
      setIsAutoPlaying(true);
    }, 800);
  };

  const goToNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    setIsAutoPlaying(false);
    setTimeout(() => {
      setIsTransitioning(false);
      setIsAutoPlaying(true);
    }, 800);
  };

  return (
    <section className="relative w-full h-[60vh] sm:h-[70vh] md:h-[80vh] lg:h-[90vh] overflow-hidden bg-black">
      {/* Carousel Slides */}
      <div className="relative w-full h-full">
        <div 
          className="flex w-full h-full transition-transform duration-800 ease-in-out transform-gpu"
          style={{
            transform: `translateX(-${currentSlide * 100}%)`,
            willChange: 'transform'
          }}
        >
          {carouselSlides.map((slide, index) => (
            <div
              key={slide.id}
              className="w-full h-full flex-shrink-0 relative"
            >
              {/* Background Image */}
              <div className="relative w-full h-full">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover"
                  priority={index === 0}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
              </div>

              {/* Content */}
              <div className="absolute inset-0 flex items-center">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="max-w-2xl space-y-4 sm:space-y-6 text-white text-center sm:text-left">
                    <div className="space-y-2">
                      <p className="text-primary font-semibold text-sm sm:text-base lg:text-lg tracking-wide uppercase">
                        {slide.subtitle}
                      </p>
                      <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
                        {slide.title}
                      </h1>
                    </div>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-200 leading-relaxed max-w-xl mx-auto sm:mx-0">
                      {slide.description}
                    </p>
                    <div className="flex justify-center sm:justify-start gap-4 pt-4 relative z-20">
                      <Button
                        asChild
                        size="lg"
                        className="bg-primary hover:bg-primary/90 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-full font-semibold transition-all duration-500 ease-in-out hover:scale-105 relative z-20 text-sm sm:text-base transform-gpu"
                      >
                        <Link href={slide.buttonLink} className="relative z-20">
                          <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                          {slide.buttonText}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows - Responsive */}
      <button
        onClick={goToPrevious}
        disabled={isTransitioning}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-all duration-500 ease-in-out hover:scale-110 z-10 disabled:opacity-50 disabled:cursor-not-allowed transform-gpu"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
      </button>
      <button
        onClick={goToNext}
        disabled={isTransitioning}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-all duration-500 ease-in-out hover:scale-110 z-10 disabled:opacity-50 disabled:cursor-not-allowed transform-gpu"
        aria-label="Next slide"
      >
        <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
      </button>

      {/* Slide Indicators - Responsive */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 sm:space-x-3 z-10">
        {carouselSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            disabled={isTransitioning}
            className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-500 ease-in-out transform-gpu ${
              index === currentSlide
                ? "bg-primary scale-125"
                : "bg-white/50 hover:bg-white/70 hover:scale-110"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-black/30">
        <div
          className="h-full bg-primary transition-all duration-300 ease-linear"
          style={{
            width: isAutoPlaying ? `${((currentSlide + 1) / carouselSlides.length) * 100}%` : '0%'
          }}
        />
      </div>
    </section>
  );
}