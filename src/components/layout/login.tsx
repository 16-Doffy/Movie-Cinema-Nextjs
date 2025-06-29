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
import Spinner from "../common/Spinner";
import { getRoleFromToken } from "@/lib/getRoleFromToken";
import Image from "next/image";

export default function UserMenu() {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const role = getRoleFromToken();
  const picture = profile?.picture ?? "/icon.svg";

  const logOut = async () => {
    sessionStorage.clear();
    await authApi.logout();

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
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!auth.isAuthenticated || !profile) {
    return (
      <button
        onClick={() => auth.signinRedirect()}
        className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
      >
        <span className="relative z-10">Sign in</span>
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center space-x-2 px-2 py-1 rounded-full hover:bg-primary/10 transition-all duration-300"
        >
          <img
            src={picture || "/icon.svg"}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/icon.svg";
            }}
            alt={profile.name || "User"}
            width={32}
            height={32}
            className="rounded-full object-cover"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-52 glass-effect-strong border border-border/30 shadow-xl"
      >
        <div className="px-3 py-2 font-semibold text-sm text-muted-foreground truncate max-w-[180px]">
          {profile.name || "User"}
        </div>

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
          onClick={() => logOut()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
