"use client";
import { Suspense } from "react";
import SearchMovie from "@/components/features/search/SearchMovie";

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchMovie />
    </Suspense>
  );
}
