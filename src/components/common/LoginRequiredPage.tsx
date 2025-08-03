"use client";

import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import AlertModal from "@/components/ui/AlertModal";

export default function LoginRequiredPage() {
  const auth = useAuth();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Hiển thị popup ngay khi component mount
    setShowModal(true);
  }, []);

  const handleSignIn = () => {
    setShowModal(false);
    auth.signinRedirect();
  };

  const handleClose = () => {
    setShowModal(false);
    // Redirect về homepage
    window.location.href = "/";
  };

  return (
    <>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative max-w-md w-full mx-4 bg-black dark:bg-gray-800 rounded-lg p-6 shadow-2xl border-2 border-red-500">
            <h3 className="text-lg text-red-500 font-semibold mb-2">
              Login Required
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Please login to continue
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSignIn}
                className="flex-1 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
