"use client";

import { AuthProvider } from "react-oidc-context";
import React from "react";

const oidcConfig = {
  authority:
    "https://cognito-idp.ap-southeast-2.amazonaws.com/ap-southeast-2_FbTBhJIOj",
  client_id: "esav8eju38mk78oaej09op9fk",
  redirect_uri: "http://localhost:3000",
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
