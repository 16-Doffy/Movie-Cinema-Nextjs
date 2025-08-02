"use client";

import Image from 'next/image';
import { Toaster } from 'react-hot-toast';
import UserProfile from '@/components/features/users/UserProfile';
import BackButton from "@/components/common/BackButton";
import Link from 'next/link';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-black">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[length:20px_20px]"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent"></div>

      <div className="relative container mx-auto px-4 py-4 sm:py-8">
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-full mb-4 sm:mb-6 shadow-2xl">
            <Image
              src="/Logo.png"
              alt="TixCiné"
              width={32}
              height={32}
              className="object-contain sm:w-12 sm:h-12"
            />
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-4 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Profile
          </h1>
          
          <p className="text-white/60 text-sm sm:text-base">
            Manage your TixCiné account information
          </p>
        </div>

        {/* User Profile Component */}
        <div className="max-w-4xl mx-auto">
          <UserProfile />
        </div>

        {/* Navigation Menu */}
        <div className="fixed bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-1 sm:p-2 border border-red-500/30">
            <div className="flex space-x-1 sm:space-x-2">
              <Link
                href="/userprofile"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white text-xs sm:text-sm"
              >
                Profile
              </Link>
              <Link
                href="/userprofile/bookinghistory"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white/70 hover:text-white hover:bg-black/20 transition-all duration-300 text-xs sm:text-sm"
              >
                History
              </Link>
              <Link
                href="/userprofile/scorehistory"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white/70 hover:text-white hover:bg-black/20 transition-all duration-300 text-xs sm:text-sm"
              >
                Scores
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            backdropFilter: 'blur(10px)',
          },
        }}
      />
    </div>
  );
}