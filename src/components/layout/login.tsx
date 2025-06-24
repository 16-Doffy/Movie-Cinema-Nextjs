"use client";

import { useAuth } from "react-oidc-context";
import Link from "next/link";
import { LogOut, User, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { authApi } from "@/api";
import Cookies from "js-cookie";
<<<<<<< HEAD
=======
import Spinner from "../common/Spinner";
import { getRoleFromToken } from "@/lib/getRoleFromToken";
>>>>>>> feature/login

export default function UserMenu() {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const role = getRoleFromToken();
  const logOut = () => {
    const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
    const logoutUri = "http://localhost:3000";
    const cognitoDomain =
      "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
      logoutUri
    )}`;

    sessionStorage.clear();

    authApi.logout();
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
  };

  if (auth.isLoading) {
    return (
      <div className="flex items-center justify-center w-32 h-10">
        <Spinner />
      </div>
    );
  }

  if (!auth.isAuthenticated || !profile) {
    return (
      <button
        onClick={() => auth.signinRedirect()}
        className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
      >
        <span className="relative z-10">Sign in / Register</span>
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center space-x-2 px-3 py-2 rounded-xl hover:bg-primary/10 transition-all duration-300 text-sm"
        >
          {/* <Image
            src={profile.picture || "/placeholder-avatar.png"}
            alt={profile.name || "User"}
            width={32}
            height={32}
            className="rounded-full object-cover"
            unoptimized // Thêm dòng này để tạm thời bỏ qua lỗi
          /> */}
          <span className="max-w-[120px] truncate">
            {profile.name || "User"}
          </span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-52 glass-effect-strong border border-border/30 shadow-xl"
      >
        {role === 2 || role === 3 ? (
          <DropdownMenuItem asChild>
            <Link
              href="/admin"
              className="flex items-center space-x-2 hover:text-blue-700"
            >
              <User className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/userprofile" className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                href="/booking-history"
                className="flex items-center space-x-2"
              >
                <Ticket className="w-4 h-4" />
                <span>Booking History</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuItem
          className="text-red-600 hover:text-red-700"
          onClick={logOut}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
