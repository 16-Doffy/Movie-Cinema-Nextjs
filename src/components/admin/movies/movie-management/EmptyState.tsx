"use client";

import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Film, RotateCcw } from "lucide-react";

// Staggered animations utility (reused from MovieList)
const staggeredAnimations = {
  pulse: (index: number, delay: number = 50) => ({
    animationDelay: `${index * delay}ms`,
    animationDuration: "500ms",
    animationFillMode: "both",
    animationName: "pulse",
  }),
};

interface EmptyStateProps {
  searchTerm?: string;
  filterStatus?: "all" | "active" | "deleted";
  onClearSearch?: () => void;
}

export const EmptyState = memo(
  ({ searchTerm, filterStatus, onClearSearch }: EmptyStateProps) => {
    return (
      <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 backdrop-blur-2xl relative overflow-hidden animate-fade-in">
        <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
        <div className="relative p-12 text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="p-6 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full glass-effect-strong">
                <Film
                  className="h-12 w-12 text-primary"
                  style={staggeredAnimations.pulse(0)}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-full animate-ping" />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-foreground">
                {searchTerm ? "No Movies Found" : "No Movies Yet"}
              </h3>
              <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
                {searchTerm
                  ? `No movies match your search for "${searchTerm}". Try adjusting your search terms or filters.`
                  : filterStatus === "deleted"
                  ? "No deleted movies found. All movies are currently active."
                  : "Start building your movie catalog by adding your first movie."}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                {searchTerm && onClearSearch && (
                  <Button
                    onClick={onClearSearch}
                    variant="outline"
                    className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Clear Search
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }
);

EmptyState.displayName = "EmptyState";
