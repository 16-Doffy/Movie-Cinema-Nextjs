'use client';

import dynamic from 'next/dynamic';

const SeatSelection = dynamic(() => import('@/components/seat/SeatSelection'), { ssr: false });

export default function SeatPage() {
  return <SeatSelection />;
} 