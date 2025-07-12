"use client";
import { Suspense } from "react";
import BookingSuccessClient from "./BookingSuccessClient";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import PageLayout from '@/components/common/PageLayout';
import BookingSuccess from '@/components/features/booking/BookingSuccess/BookingSuccess';
import { useSearchParams } from 'next/navigation';

interface TicketInfo {
  ticketId: string;
  movieName: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BookingSuccessClient />
    </Suspense>
  );
} 