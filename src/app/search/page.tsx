'use client';

import SearchMovie from "@/components/features/search/SearchMovie";
import Link from "next/link";
import { useEffect, useState } from "react";
import useSWR from "swr";

export default function SearchPage() {
  return <SearchMovie />;
}
