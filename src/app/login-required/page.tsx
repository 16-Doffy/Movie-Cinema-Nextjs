"use client";

import { useAuth } from "react-oidc-context";
import { Button } from "@/components/ui/button";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

const LoginRequiredModalContent = () => {
  const auth = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Decode URI components for proper display
const redirectUrl = sessionStorage.getItem('login_redirect') || '/booking';
const message = sessionStorage.getItem('login_message') || 'Bạn cần đăng nhập để đặt vé';

  const handleSignIn = () => {
    auth.signinRedirect({
      state: { returnTo: redirectUrl }
    });
  };

  const handleClose = () => {
    router.push('/');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative max-w-md w-full mx-4 bg-black dark:bg-gray-800 rounded-lg p-6 shadow-2xl border-2 border-red-500">
        <h3 className="text-lg text-red-500 font-semibold mb-2 text-center">
          Login Required
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 text-center">
          {message}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSignIn} className="flex-1 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80">
            Login
          </Button>
        </div>
      </div>
    </div>
  );
};

const LoginRequiredModal = () => {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        <div className="relative max-w-md w-full mx-4 bg-black dark:bg-gray-800 rounded-lg p-6 shadow-2xl border-2 border-red-500">
          <div className="text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500 mx-auto mb-2"></div>
            <p className="text-gray-600 dark:text-gray-300">Loading...</p>
          </div>
        </div>
      </div>
    }>
      <LoginRequiredModalContent />
    </Suspense>
  );
};

export default LoginRequiredModal;