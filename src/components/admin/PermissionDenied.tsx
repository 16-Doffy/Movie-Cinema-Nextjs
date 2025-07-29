"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldX, Clock, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface PermissionDeniedProps {
  message?: string;
  redirectTo?: string;
  showBackButton?: boolean;
}

export function PermissionDenied({
  message = "You don't have permission to access this page.",
  redirectTo = "/",
  showBackButton = true,
}: PermissionDeniedProps) {
  const [countdown, setCountdown] = useState(5);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push(redirectTo);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router, redirectTo]);

  const handleRedirectNow = () => {
    router.push(redirectTo);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Enhanced Animated Background Elements - matching Schedule Management */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
        {/* Additional ambient particles */}
        <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-emerald-500/3 rounded-full blur-2xl animate-pulse animation-delay-1000" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-blue-500/3 rounded-full blur-2xl animate-pulse animation-delay-3000" />
        {/* Floating geometric elements */}
        <div className="absolute top-10 right-1/3 w-6 h-6 bg-primary/10 rounded rotate-45 animate-float animation-delay-2000" />
        <div className="absolute bottom-1/3 left-10 w-4 h-4 bg-rose-500/10 rounded-full animate-float animation-delay-4000" />
        <div className="absolute top-2/3 right-20 w-8 h-8 bg-violet-500/10 rotate-12 animate-float animation-delay-1000" />
        {/* Subtle moving grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
            animation: "grid-move 20s linear infinite",
          }}
        />
      </div>

      <div className="container mx-auto p-6 flex items-center justify-center min-h-screen relative z-10">
        <div className="max-w-lg w-full">
          {/* Enhanced Glass Morphism Card - matching Schedule Management style */}
          <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
            <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

            <div className="relative p-8 md:p-12 text-center group">
              {/* Enhanced Icon with Cinema Theme */}
              <div className="relative mx-auto w-24 h-24 mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-red-600 rounded-full animate-pulse opacity-20"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg">
                  <ShieldX className="w-12 h-12 text-white drop-shadow-sm" />
                </div>
              </div>

              {/* Enhanced Title with Cinema Typography */}
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 mb-4">
                Access Denied
              </h1>

              {/* Enhanced Message */}
              <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 mb-8">
                {message}
              </p>

              {/* Enhanced Countdown with Glass Effect */}
              <div className="relative overflow-hidden glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-xl p-6 mb-8 animate-fade-in animation-delay-600">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5"></div>
                <div className="relative flex items-center justify-center space-x-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-1">
                      {countdown}
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">
                      Redirecting to login...
                    </div>
                  </div>
                </div>
                {/* Progress bar with primary theme */}
                <div
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-primary/80 transition-all duration-1000"
                  style={{ width: `${((5 - countdown) / 5) * 100}%` }}
                ></div>
              </div>

              {/* Enhanced Action Buttons with Cinema Theme */}
              <div className="space-y-4">
                <button
                  onClick={handleRedirectNow}
                  className="group relative w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 font-semibold py-4 px-8 rounded-xl overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center justify-center gap-2">
                    <ShieldX className="w-5 h-5" />
                    Go to Login Now
                  </span>
                </button>

                {showBackButton && (
                  <Link
                    href="/"
                    className="group w-full inline-flex items-center justify-center space-x-3 glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl text-foreground font-semibold py-4 px-8 rounded-xl transition-all duration-300 hover:scale-105 hover:bg-primary/5"
                  >
                    <div className="p-1 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <ArrowLeft className="w-4 h-4" />
                    </div>
                    <span>Back to Home</span>
                  </Link>
                )}
              </div>

              {/* Enhanced Additional Info with Cinema Styling */}
              <div className="mt-8 pt-6 border-t border-primary/20">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <ShieldX className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    Need Help?
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  If you believe this is an error, please contact your
                  administrator or check your account permissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
