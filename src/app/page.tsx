"use client";
import {
  CarouselSection,
  FeaturedMoviesSection,
  FeaturesSection,
} from "@/components/home";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import AuthCallbackModal from "@/components/ui/AuthCallbackModal";

export default function Home() {
  const searchParams = useSearchParams();
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Show modal if error, error_description, or code present in URL
    const error = searchParams.get("error");
    const errorDesc = searchParams.get("error_description");
    const code = searchParams.get("code");
    if (error || errorDesc || code) {
      setShowAuthModal(true);
    }
  }, [searchParams]);

  return (
    <>
      <CarouselSection />
      <FeaturedMoviesSection />
      <FeaturesSection />
      <AuthCallbackModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
}
