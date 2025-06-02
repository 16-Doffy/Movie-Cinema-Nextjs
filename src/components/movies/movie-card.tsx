"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Star, Clock, Tag } from "lucide-react";
import { Movie } from "@/types";

interface MovieCardProps {
  movie: Movie;
  className?: string;
  featured?: boolean;
}

export function MovieCard({
  movie,
  className,
  featured = false,
}: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{
        y: -10,
        transition: { duration: 0.2 },
      }}
      className={className}
    >
      <Card
        className={cn(
          "overflow-hidden h-full transition-all duration-300 border-white/10 glass-effect ",
          isHovered && "shadow-xl shadow-primary/20 border-primary/20 scale-[1.02] glass-effect-strong",
          featured && "md:flex md:flex-row"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={cn(
            "relative aspect-[2/3] w-full overflow-hidden rounded-t-lg",
            featured && "md:w-2/5 md:aspect-auto md:rounded-l-lg md:rounded-tr-none"
          )}
        >
          <Image
            src={movie.posterUrl}
            alt={movie.title}
            fill
            className={cn(
              "object-cover transition-transform duration-500",
              isHovered && "scale-110"
            )}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-t from-background/90 to-transparent opacity-0 transition-opacity duration-300",
              isHovered && "opacity-100"
            )}
          />
          <div className="absolute top-2 right-2 bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
            {movie.rating}
          </div>
        </div>

        <div className={cn("flex flex-col h-full", featured && "md:w-3/5")}>
          <CardContent className="p-5 flex-grow">
            <h3 className={cn(
              "font-bold text-lg line-clamp-1 transition-colors",
              isHovered ? "text-primary" : "text-foreground"
            )}>
              {movie.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
              <div className="flex items-center">
                <Tag className="h-3.5 w-3.5 mr-1.5 text-primary/80" />
                <span>{movie.genre}</span>
              </div>
              <span>•</span>
              <div className="flex items-center">
                <Clock className="h-3.5 w-3.5 mr-1.5 text-primary/80" />
                <span>{movie.duration}</span>
              </div>
            </div>

            {featured ? (
              <p className="text-sm mt-4 mb-2 line-clamp-3 text-foreground/90">
                {movie.description}
              </p>
            ) : (
              <p className="text-sm line-clamp-2 mt-3 text-foreground/80">
                {movie.description}
              </p>
            )}

            {featured && (
              <div className="flex items-center mt-3">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="h-4 w-4 text-yellow-500 fill-yellow-500"
                    />
                  ))}
                </div>
                <span className="text-sm ml-2 font-medium">5.0</span>
              </div>
            )}
          </CardContent>

          <CardFooter className="p-5 pt-0">
            <Button
              asChild
              className={cn(
                "w-full transition-all duration-300 rounded-full font-medium",
                isHovered ? "bg-primary shadow-lg shadow-primary/25" : "bg-primary/90"
              )}
              style={{ transform: isHovered ? "translateY(-4px)" : "none" }}
            >
              <Link href={`/movies/${movie.id}`}>Book Now</Link>
            </Button>
          </CardFooter>
        </div>
      </Card>
    </motion.div>
  );
}
