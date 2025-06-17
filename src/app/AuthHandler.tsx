"use client";

import { useEffect } from "react";
import { useAuth } from "react-oidc-context";

export default function AuthHandler() {
  const auth = useAuth();

  useEffect(() => {
    const sendUserDataToBackend = async () => {
      if (!auth.isAuthenticated || !auth.user?.profile) return;

      const profile = auth.user.profile;

      const userData = {
        sub: profile.sub,
        email: profile.email,
        // phone_number: profile.phone_number,
        name: profile.name || "",
        // birthdate: profile.birthdate,
        // gender: profile.gender,
        picture: profile.picture || "",
        // id_token: auth.user?.id_token,
      };

      try {
        const res = await fetch(
          "https://benestjs-production.up.railway.app/auth/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
          }
        );

        if (!res.ok) throw new Error("Failed to send user data");

        const data = await res.json();
        console.log("Data send:", userData);
        console.log("Data response:", data);
      } catch (err) {
        console.error("Error sending user data:", err);
      }
    };

    sendUserDataToBackend();
  }, [auth.isAuthenticated, auth.user]);

  return null;
}
