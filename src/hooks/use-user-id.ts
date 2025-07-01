import { useAuth } from "react-oidc-context";

export function useUserId() {
  const auth = useAuth();
  return auth.isAuthenticated && auth.user?.profile?.sub
    ? auth.user.profile.sub
    : null;
} 