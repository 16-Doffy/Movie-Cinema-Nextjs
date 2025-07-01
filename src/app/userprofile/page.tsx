"use client";

import Image from 'next/image';
<<<<<<< HEAD
import { Toaster } from 'react-hot-toast';
import UserProfile from '@/components/features/users/UserProfile';
import BackButton from "@/components/common/BackButton";
=======
import { ArrowLeft, Film, Sparkles, Star, Pencil } from 'lucide-react';
import { toast } from 'react-hot-toast';
import UserProfile, { UserProfileData } from '@/components/features/users/UserProfile';
import BackButton from "@/components/common/BackButton"; // Import BackButtonProps type
>>>>>>> a55d1026be1abda87df98a16c2085ef6613621d5

export default function ProfilePage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      <Toaster position="top-center" />
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      <div className="container mx-auto px-4 py-4 md:py-8 relative">
<<<<<<< HEAD
        <div className="mb-4 md:mb-8">
          <BackButton href="/" label="Back to Home" />
=======
        {/* Back Button */}
        {/* <div className="mb-4 md:mb-8">// old one
          <Link
            href="/"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
          >
            <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div> */}
        <div className="mb-4 md:mb-8">
          <BackButton href="/" label="Go Back" />
>>>>>>> a55d1026be1abda87df98a16c2085ef6613621d5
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