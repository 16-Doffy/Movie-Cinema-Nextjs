// // src/lib/api/fetcher.ts
// import Cookies from "js-cookie";
// import { authApi } from "@/api";

// export const fetcher = async (...args: Parameters<typeof fetch>) => {
//   const [resource, config = {}] = args;

//   let accessToken = Cookies.get("accessToken") ?? "";

//   config.headers ??= {};
//   (
//     config.headers as Record<string, string>
//   ).Authorization = `Bearer ${accessToken}`;

//   let response = await fetch(resource, config);

//   if (response.status === 401) {
//     const newToken = await authApi.refreshToken();
//     accessToken = newToken ?? "";

<<<<<<< HEAD
//     if (accessToken) {
//       (
//         config.headers as Record<string, string>
//       ).Authorization = `Bearer ${accessToken}`;
//       response = await fetch(resource, config);
//     }
//   }
//   // if (!accessToken) {
//   //   window.location.href = "/";
//   //   return;
//   // }
=======
    if (accessToken) {
      (
        config.headers as Record<string, string>
      ).Authorization = `Bearer ${accessToken}`;
      response = await fetch(resource, config); // Gửi lại
    }
  }
<<<<<<< Updated upstream
=======
  // if (!accessToken) {
  //   window.location.href = "/";
  //   return;
  // }
>>>>>>> Stashed changes
>>>>>>> feature/search-select-showtime-movies

//   if (!response.ok) throw new Error("Fetch failed");

//   return response.json();
// };
