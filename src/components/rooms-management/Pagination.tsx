import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaginationProps } from "./types";

export function Pagination({ currentPage, filteredCount, totalCount }: PaginationProps) {
  return (
    <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
      <div>
        Showing {filteredCount} of {totalCount} rooms
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" disabled={currentPage === 1}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="px-4 py-2 rounded-md bg-primary/10">
          Page {currentPage}
        </span>
        <Button variant="outline" size="icon">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}