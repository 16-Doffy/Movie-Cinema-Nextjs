import React from "react";

interface TicketCardHeaderProps {
  movieName: string;
  className?: string;
}

export const TicketCardHeader: React.FC<TicketCardHeaderProps> = ({ movieName, className }) => (
  <div className="relative p-8 bg-primary hover:bg-primary/90 to-accent/20 border-b border-border">
    <div className="absolute inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />
    <div className="relative flex justify-between items-start">
      <div className="space-y-2">
        <h2 className={`text-3xl sm:text-4xl font-bold tracking-tight text-foreground break-words whitespace-normal text-center md:text-left ${className}`}>
          {movieName}
        </h2>
      </div>
    </div>
  </div>
); 