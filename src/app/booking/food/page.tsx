"use client";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import FoodSelection from "@/components/features/food/FoodSelection";

export default function FoodPage() {
  return <FoodSelection />;
} 