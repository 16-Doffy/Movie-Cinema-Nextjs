"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@radix-ui/react-dialog";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";
import styles from "../MovieCard/MovieCard.styles";
export function SearchDialog() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Hotkey để mở search (Cmd/Ctrl + Shift + k)
  useHotkeys("ctrl+shift + k, cmd+k", () => {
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
        <button className={styles.ButtonContainer}>
          <div className={styles.buttonmid}></div>
          <Search className={styles.seachAtHome} />
        </button>
      </DialogTrigger>
      <DialogContent className={styles.dialogContentHeader}>
        <form onSubmit={handleSubmit} className={styles.formm}>
          <div className={styles.bodyForm}>
            <Input
              ref={inputRef}
              type="search"
              placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
              className={styles.inputt}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className={styles.Qbutton}
              >
                <X className={styles.iconXclose} />
              </button>
            )}
          </div>
          <div className={styles.notify}>
            <span>Nhấn Enter để tìm kiếm</span>
            <kbd className={styles.containLogo}>
              <span className="text-xs">&#9830;TXciné</span>
            </kbd>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
