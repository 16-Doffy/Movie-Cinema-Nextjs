// "use client";

// import { useAuth as useOIDCAuth } from "react-oidc-context";

// export function useAuth() {
//   const auth = useOIDCAuth();

//   const signOut = () => {
//     const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
//     const logoutUri = "http://localhost:3000";
//     const cognitoDomain =
//       "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";
//     window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
//       logoutUri
//     )}`;
//   };

//   const signIn = () => {
//     auth.signinRedirect();
//   };

//   return {
//     ...auth,
//     signIn,
//     signOut,
//   };
// }
