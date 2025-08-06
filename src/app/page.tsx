"use client";
import {
  CarouselSection,
  FeaturedMoviesSection,
  FeaturesSection,
} from "@/components/home";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AuthCallbackModal from "@/components/ui/AuthCallbackModal";

function HomeContent() {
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

export default function Home() {
  return (
    <Suspense fallback={
      <>
        <CarouselSection />
        <FeaturedMoviesSection />
        <FeaturesSection />
      </>
    }>
      <HomeContent />
    </Suspense>
  );
}
