"use client";

import { useAuth as useOIDCAuth } from "react-oidc-context";

export function useAuth() {
  const auth = useOIDCAuth();

  const signOut = () => {
    const clientId = "esav8eju38mk78oaej09op9fk";
    const logoutUri = "http://localhost:3000";
    const cognitoDomain =
      "https://ap-southeast-2fbtbhjioj.auth.ap-southeast-2.amazoncognito.com";
    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
      logoutUri
    )}`;
  };

  const signIn = () => {
    auth.signinRedirect();
  };

  return {
    ...auth,
    signIn,
    signOut,
  };
}
