import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

interface ActionBarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export function ActionBar({ search, onSearchChange }: ActionBarProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 animate-slide-in-right animation-delay-200">
      <Button 
        asChild 
        className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg hover-scale transition-all duration-300 shadow-lg"
      >
        <Link href="/cinema-rooms/new" className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add New Room
        </Link>
      </Button>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search rooms..."
          className="w-64 pl-10 bg-input/50 border-border/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
}