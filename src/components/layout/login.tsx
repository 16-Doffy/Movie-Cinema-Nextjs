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
import Cookies from "js-cookie";
import { useEffect } from "react";

// Mobile User Avatar - chỉ chuyển hướng đến profile
export function MobileUserAvatar() {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const picture = profile?.picture ?? "/icon.svg";

  // Check and restore authentication from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Only restore if not already authenticated
    if (!auth.isAuthenticated && !Cookies.get("accessToken")) {
      const storedAuthToken = localStorage.getItem("payment_auth_token");
      const storedRefreshToken = localStorage.getItem("payment_refresh_token");
      const storedUserId = localStorage.getItem("payment_user_id");
      
      if (storedAuthToken) {
        console.log("🔐 MobileUserAvatar - Restoring authentication state from localStorage");
        Cookies.set("accessToken", storedAuthToken, { path: "/" });
        if (storedRefreshToken) {
          Cookies.set("refreshToken", storedRefreshToken, { path: "/" });
        }
        if (storedUserId) {
          Cookies.set("userId", storedUserId, { path: "/" });
        }
        
        // Clear stored auth data after restoration
        localStorage.removeItem("payment_auth_token");
        localStorage.removeItem("payment_refresh_token");
        localStorage.removeItem("payment_user_id");
        
        // Force auth state refresh
        window.location.reload();
      }
    }
  }, [auth.isAuthenticated]);

  if (auth.isLoading) {
    return (
      <div className="flex items-center justify-center w-8 h-8">
        <Spinner />
      </div>
    );
  }

  if (!auth.isAuthenticated || !profile) {
    return (
      <button
        onClick={() => auth.signinRedirect()}
        className="rounded-xl px-3 py-1.5 text-sm bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
      >
        <span className="relative z-10">Sign in</span>
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>
    );
  }

  return (
    <Link href="/userprofile">
      <Button
        variant="ghost"
        className="flex items-center space-x-2 px-2 py-1 rounded-full hover:bg-primary/10 transition-all duration-300"
      >
        <Image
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
    </Link>
  );
}

export default function UserMenu() {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const role = getRoleFromToken();
  const picture = profile?.picture ?? "/icon.svg";

  // Check and restore authentication from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Only restore if not already authenticated
    if (!auth.isAuthenticated && !Cookies.get("accessToken")) {
      const storedAuthToken = localStorage.getItem("payment_auth_token");
      const storedRefreshToken = localStorage.getItem("payment_refresh_token");
      const storedUserId = localStorage.getItem("payment_user_id");
      
      if (storedAuthToken) {
        console.log("🔐 UserMenu - Restoring authentication state from localStorage");
        Cookies.set("accessToken", storedAuthToken, { path: "/" });
        if (storedRefreshToken) {
          Cookies.set("refreshToken", storedRefreshToken, { path: "/" });
        }
        if (storedUserId) {
          Cookies.set("userId", storedUserId, { path: "/" });
        }
        
        // Clear stored auth data after restoration
        localStorage.removeItem("payment_auth_token");
        localStorage.removeItem("payment_refresh_token");
        localStorage.removeItem("payment_user_id");
        
        // Force auth state refresh
        window.location.reload();
      }
    }
  }, [auth.isAuthenticated]);

  const logOut = async () => {
    // Sử dụng global logout function nếu có
    if (window.logoutUser) {
      await window.logoutUser();
    } else {
      // Fallback nếu global function chưa có
      sessionStorage.clear();
      await authApi.logout();

      const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
      const logoutUri = "https://tixcine.vercel.app";
      const cognitoDomain =
        "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

      window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        logoutUri
      )}`;
    }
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
          <Image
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
                href="/userprofile/bookinghistory"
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
