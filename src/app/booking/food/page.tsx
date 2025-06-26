'use client';
import FoodSelection from "@/components/features/food/FoodSelection";
import { useRouter } from "next/navigation";
import { Button } from '@/components/ui/button';

export default function FoodPage() {
  const router = useRouter();
  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <Button
        variant="outline"
        style={{ margin: '24px 0 16px 0' }}
        onClick={() => router.push('/seat')}
      >
        Back to seat selection
      </Button>
      <FoodSelection />
    </div>
  );
} 