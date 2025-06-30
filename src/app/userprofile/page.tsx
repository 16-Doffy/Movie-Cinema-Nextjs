"use client";

import Image from 'next/image';
import { Toaster } from 'react-hot-toast';
import UserProfile from '@/components/features/users/UserProfile';
import BackButton from "@/components/common/BackButton";

export default function ProfilePage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      <Toaster position="top-center" />
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      <div className="container mx-auto px-4 py-4 md:py-8 relative">
        <div className="mb-4 md:mb-8">
          <BackButton href="/" label="Back to Home" />
        </div>

        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 glass-effect-ultra rounded-full mb-4 md:mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
            <Image
              src="/Logo.png"
              alt="TixCiné"
              width={48}
              height={48}
              className="object-contain md:w-[60px] md:h-[60px]"
            />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2">
            Profile
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage your TixCiné account information
          </p>
        </div>

        <UserProfile />
      </div>
    </div>
  );
}