"use client";

import { useEffect } from "react";
import { useAuth } from "react-oidc-context";
import { authApi } from "@/api";

export default function AuthHandler() {
  const auth = useAuth();

  useEffect(() => {
    const syncWithBackend = async () => {
      if (!auth.isAuthenticated || !auth.user?.profile) return;
      await authApi.loginWithOidc(auth.user.profile);
    };

    syncWithBackend();
  }, [auth.isAuthenticated, auth.user]);

  return null;
}
