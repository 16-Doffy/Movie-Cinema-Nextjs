"use client";

import { useAuth } from "react-oidc-context";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const LoginRequiredModalContent = () => {
  const auth = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');

  useEffect(() => {
    // Chỉ chạy trên client side
    setRedirectUrl(sessionStorage.getItem('login_redirect') || '/booking');
    setMessage(sessionStorage.getItem('login_message') || 'Bạn cần đăng nhập để đặt vé');
    setIsLoading(false);
  }, []);

  const handleSignIn = () => {
    if (!auth) return;
    auth.signinRedirect({
      state: { returnTo: redirectUrl }
    });
  };

  const handleClose = () => {
    router.push('/');
  };

  if (isLoading) {
    return <div className="...">Loading...</div>;
  }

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
export default function LoginRequiredModal() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginRequiredModalContent />
    </Suspense>
  );
}
