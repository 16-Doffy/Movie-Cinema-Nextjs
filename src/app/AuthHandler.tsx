"use client";

import { useEffect } from "react";
import { useAuth } from "react-oidc-context";
import { authApi } from "@/api";

export default function AuthHandler() {
  const auth = useAuth();

  useEffect(() => {
    const syncWithBackend = async () => {
      if (!auth.isAuthenticated || !auth.user?.profile) return;

      const hasSynced = sessionStorage.getItem("hasSynced");

      if (hasSynced) return;

      await authApi.loginWithOidc(auth.user.profile);
      sessionStorage.setItem("hasSynced", "true");
    };

    syncWithBackend();
  }, [auth.isAuthenticated, auth.user]);

  return null;
}
