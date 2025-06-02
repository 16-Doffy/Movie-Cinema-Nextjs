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

export function MovieCard({ movie, className, featured = false }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
      className={className}
    >
      <Card 
        className={cn("overflow-hidden h-full transition-all duration-300", 
          isHovered && "shadow-xl",
          featured && "md:flex md:flex-row"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className={cn(
            "relative aspect-[2/3] w-full overflow-hidden",
            featured && "md:w-2/5 md:aspect-auto"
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
              "absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-0 transition-opacity duration-300",
              isHovered && "opacity-100"
            )} 
          />
          <div className="absolute top-2 right-2 bg-background/80 text-foreground px-2 py-1 rounded text-xs font-medium backdrop-blur-sm">
            {movie.rating}
          </div>
        </div>
        
        <div className={cn(
          "flex flex-col h-full",
          featured && "md:w-3/5"
        )}>
          <CardContent className="p-4 flex-grow">
            <h3 className="font-bold text-lg line-clamp-1">{movie.title}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <div className="flex items-center">
                <Tag className="h-3.5 w-3.5 mr-1" />
                <span>{movie.genre}</span>
              </div>
              <span>•</span>
              <div className="flex items-center">
                <Clock className="h-3.5 w-3.5 mr-1" />
                <span>{movie.duration}</span>
              </div>
            </div>
            
            {featured ? (
              <p className="text-sm mt-3 mb-2 line-clamp-3">{movie.description}</p>
            ) : (
              <p className="text-sm line-clamp-2 mt-2">{movie.description}</p>
            )}
            
            {featured && (
              <div className="flex items-center mt-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className="h-4 w-4 text-yellow-500 fill-yellow-500" 
                    />
                  ))}
                </div>
                <span className="text-sm ml-2">5.0</span>
              </div>
            )}
          </CardContent>
          
          <CardFooter className="p-4 pt-0">
            <Button asChild className="w-full">
              <Link href={`/movies/${movie.id}`}>
                Book Now
              </Link>
            </Button>
          </CardFooter>
        </div>
      </Card>
    </motion.div>
  );
}
