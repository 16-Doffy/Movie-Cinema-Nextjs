"use client";

import { AuthProvider } from "react-oidc-context";
import React from "react";

const oidcConfig = {
  authority:
    "https://cognito-idp.ap-southeast-2.amazonaws.com/ap-southeast-2_oknP9GL6G",
  client_id: "7q6v2g032v96m0ft5tt3sdpjb2",
  // redirect_uri: "https://tixcine.vercel.app",
  redirect_uri: "https://tixcine.vercel.app",
  response_type: "code",
  scope: "profile openid email",
};

export function AuthProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthProvider {...oidcConfig}>{children}</AuthProvider>;
}
