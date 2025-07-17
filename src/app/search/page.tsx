"use client";
import { Suspense } from "react";
import SearchMovie from "@/components/features/search/SearchMovie";
import Link from "next/link";

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchMovie />
    </Suspense>
  );
}
