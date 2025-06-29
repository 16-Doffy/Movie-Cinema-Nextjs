"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@radix-ui/react-dialog";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

export function SearchDialog() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Hotkey để mở search (Cmd/Ctrl + K)
  useHotkeys("ctrl+k, cmd+k", () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setOpen(false);
    }
  };

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="hidden sm:flex items-center justify-center h-12 w-12 rounded-2xl glass-effect-neon hover:glass-effect-ultra hover:text-primary transition-all duration-300 text-muted-foreground hover:shadow-xl shadow-primary/10 group relative overflow-hidden">
          <div className="hidden absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <Search className="h-5 w-5 relative group-hover:scale-110 transition-transform duration-300" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-0 rounded-xl overflow-hidden border border-border/50 shadow-xl">
        <DialogTitle className="sr-only">Tìm kiếm</DialogTitle>
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center px-2">
           
            <Input
              ref={inputRef}
              type="search"
              placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
              className="border-0 shadow-none focus-visible:ring-0 text-base py-2 h-auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="p-1 rounded-full hover:bg-red-500"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <div className="border-t border-border/50 px-4 py-2 text-sm text-muted-foreground flex items-center justify-between">
            <span>Nhấn Enter để tìm kiếm</span>
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">&#9830;TXciné</span>
            </kbd>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}