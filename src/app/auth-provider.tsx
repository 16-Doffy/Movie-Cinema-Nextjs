"use client";

import { AuthProvider } from "react-oidc-context";
import React from "react";

const oidcConfig = {
  authority:
    "https://cognito-idp.ap-southeast-2.amazonaws.com/ap-southeast-2_xtGIFLiRv",
  client_id: "74kbu4f2gjequs1f5jsb2ucish",
  redirect_uri: "http://localhost:3000",
  response_type: "code",
  scope: "openid email profile",
};

export function AuthProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthProvider {...oidcConfig}>{children}</AuthProvider>;
}
