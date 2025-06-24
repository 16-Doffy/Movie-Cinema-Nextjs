"use client";

import { useAuth } from "react-oidc-context";
import { useEffect } from "react";

export default function LoginPage() {
  const auth = useAuth();

  if (auth.isLoading) {
    return <div>Loading...</div>;
  }

  if (auth.error) {
    return <div>Error: {auth.error.message}</div>;
  }
  const logoutHandler = () => {
    auth.removeUser();

    sessionStorage.clear();

    window.location.href = "/";
  };
  if (auth.isAuthenticated && auth.user) {
    const profile = auth.user.profile;

    const userData = {
      sub: profile.sub,
      email: profile.email,
      phone_number: profile.phone_number,
      name: profile.name || "Unknown",
      birthdate: profile.birthdate,
      gender: profile.gender,
      picture: profile.picture || null,
      role: profile["custom:role_id"] || "no",
    };
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
        <div className="max-w-xl w-full space-y-6">
          <h2 className="text-2xl font-bold text-black text-center">
            Welcome, {auth.user?.profile.name || auth.user?.profile.email || ""}
          </h2>

          {/* Access Token */}
          <div className="bg-yellow-100 shadow rounded-md p-4 text-black break-all">
            <strong>Access Token:</strong>
            <pre>{auth.user?.access_token}</pre>
          </div>

          {/* ID Token */}
          <div className="bg-green-100 shadow rounded-md p-4 text-black break-all">
            <strong>ID Token:</strong>
            <pre className="flex overflow-auto space-y-2">
              {auth.user?.id_token}
            </pre>
          </div>

          {/* Refresh Token */}
          <div className="bg-blue-100 shadow rounded-md p-4 text-black break-all">
            <strong>Refresh Token:</strong>
            <pre>
              {auth.user?.refresh_token ||
                "No refresh token (might be omitted by server)"}
            </pre>
          </div>

          <div className="bg-white shadow rounded-md p-4 text-black space-y-2 overflow-auto max-h-[50vh]">
            <div>
              <strong>Full Profile:</strong>
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(auth.user?.profile, null, 2)}
              </pre>
            </div>
          </div>
          <pre className="whitespace-pre-wrap text-black break-all">
            {JSON.stringify(userData, null, 2)}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-black flex items-center justify-center bg-gray-50">
      Đăng nhập đi
    </div>
  );
}
