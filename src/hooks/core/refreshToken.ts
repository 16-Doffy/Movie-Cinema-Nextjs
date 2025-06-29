// // src/lib/api/refreshToken.ts
// import Cookies from "js-cookie";

// export const refreshToken = async (): Promise<string | undefined> => {
//   const storedRefreshToken = Cookies.get("refreshToken");

//   if (!storedRefreshToken) {
//     console.warn("❌ No refresh token found in cookies");
//     return;
//   }

//   try {
//     const res = await fetch(
//       "https://benestjs-production.up.railway.app/auth/refreshToken",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ refreshToken: storedRefreshToken }),
//       }
//     );

//     if (!res.ok) {
//       const errorText = await res.text();
//       console.error(`❌ Refresh failed: ${res.status} - ${errorText}`);
//       throw new Error("Refresh token request failed");
//     }

//     const data = await res.json();
//     const newAccessToken = data.access_token;

//     if (!newAccessToken) {
//       console.error("❌ No access_token received in response");
//       return;
//     }

//     // ✅ Cập nhật lại access token
//     Cookies.set("accessToken", newAccessToken, { path: "/", secure: true });

//     return newAccessToken;
//   } catch (err) {
//     console.error("❌ Failed to refresh token:", err);
//   }
// };
