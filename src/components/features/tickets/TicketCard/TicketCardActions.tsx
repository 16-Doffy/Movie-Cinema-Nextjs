import React from "react";
import { Button } from "@/components/ui/button";

interface TicketCardActionsProps {
  onDownload: () => void;
  buttonRef: React.RefObject<HTMLDivElement | null>;
  className?: string;
  buttonClass?: string;
}

export const TicketCardActions: React.FC<TicketCardActionsProps> = ({ onDownload, buttonRef, className, buttonClass }) => (
  <div
    ref={buttonRef}
    className={className || "flex flex-col sm:flex-row justify-end sm:space-x-4 space-y-2 sm:space-y-0 pt-8 mt-8 border-t border-border"}
  >
    <Button
      onClick={onDownload}
      className={buttonClass || "w-full sm:w-auto px-6 bg-primary hover:bg-primary/90 text-primary-foreground"}
    >
      Download Ticket
    </Button>
  </div>
); 