import React, { useState, useEffect } from "react";
import { User, Mail, Pencil, UserCircle, LogOut } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "react-oidc-context";
import Cookies from "js-cookie";
import { authApi } from "@/api";

// Declare global window property
declare global {
  interface Window {
    logoutUser: () => Promise<void>;
  }
}

const UserProfile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const auth = useAuth();
  const [hasLoadedFromCache, setHasLoadedFromCache] = useState(false);
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    qr_code: "",
    avatar: "", // Thêm avatar field
  });

  const fetchProfile = async (forceRefresh = false) => {
    try {
      const accessToken = Cookies.get("accessToken");
      if (!accessToken) {
        // Không hiển thị error nếu chưa có token, có thể đang load
        console.log("No access token found");
        return;
      }

      // Kiểm tra auth state, nhưng không block nếu token có sẵn
      if (!auth.isAuthenticated && !accessToken) {
        toast.error("Please login to view information");
        return;
      }

      // Chỉ load từ localStorage nếu không phải force refresh
      if (!forceRefresh) {
        const cachedProfile = localStorage.getItem("userProfile");
        if (cachedProfile) {
          try {
            const parsedProfile = JSON.parse(cachedProfile);
            // Chỉ set nếu có username trong cache
            if (parsedProfile.username) {
              setProfile((prev) => ({
                ...prev,
                ...parsedProfile,
              }));
              console.log("Loaded profile from localStorage:", parsedProfile);
              return; // Dừng ở đây nếu đã có data từ cache
            }
          } catch (e) {
            console.error("Error parsing cached profile:", e);
          }
        }
      }

      console.log("Fetching profile from API...");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/profile`,
        {
          method: "GET",
          headers: {
            accept: "*/*",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch profile");
      }

      const data = await response.json();
      const currentUserId = Cookies.get("userId");
      const profileData = {
        email: data.email,
        username: data.username,
        qr_code: data.qr_code,
        avatar: data.avatar || "",
        userId: currentUserId, // Lưu userId để kiểm tra sau này
      };

      setProfile((prev) => ({
        ...prev,
        ...profileData,
      }));

      // Lưu vào localStorage
      localStorage.setItem("userProfile", JSON.stringify(profileData));
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Unable to load user information");
    }
  };

  // Load từ localStorage khi component mount và quản lý fetch logic
  useEffect(() => {
    console.log("Component mounted, checking localStorage...");
    const cachedProfile = localStorage.getItem("userProfile");
    const currentUserId = Cookies.get("userId");
    let loadedFromCache = false;

    if (cachedProfile && currentUserId) {
      try {
        const parsedProfile = JSON.parse(cachedProfile);
        console.log("Found cached profile:", parsedProfile);

        // Kiểm tra xem cached profile có thuộc về user hiện tại không
        const cachedUserId = parsedProfile.userId || parsedProfile.sub;

        if (
          parsedProfile.username &&
          (!cachedUserId || cachedUserId === currentUserId)
        ) {
          setProfile((prev) => ({
            ...prev,
            ...parsedProfile,
          }));
          loadedFromCache = true;
          setHasLoadedFromCache(true);
          console.log("Successfully loaded profile from cache");
        } else {
          // Clear cache nếu không match với user hiện tại
          console.log(
            "Cached profile doesn't match current user, clearing cache"
          );
          localStorage.removeItem("userProfile");
        }
      } catch (e) {
        console.error("Error parsing cached profile:", e);
        localStorage.removeItem("userProfile");
      }
    } else {
      console.log("No cached profile found or no current user");
    }

    // Delay một chút để đợi auth state được khôi phục sau reload
    const timer = setTimeout(() => {
      const accessToken = Cookies.get("accessToken");
      // Luôn fetch từ API nếu có token để đảm bảo data mới nhất
      if (accessToken) {
        console.log("Fetching fresh data from API...");
        fetchProfile(true); // Force refresh để lấy data mới
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Theo dõi auth state changes và user changes
  useEffect(() => {
    const accessToken = Cookies.get("accessToken");
    const currentUserId = Cookies.get("userId");

    if (auth.isAuthenticated && accessToken && currentUserId) {
      // Kiểm tra xem có phải user mới không
      const cachedProfile = localStorage.getItem("userProfile");
      let isNewUser = true;

      if (cachedProfile) {
        try {
          const parsedProfile = JSON.parse(cachedProfile);
          const cachedUserId = parsedProfile.userId || parsedProfile.sub;
          isNewUser = cachedUserId !== currentUserId;
        } catch (e) {
          console.error("Error checking cached user:", e);
        }
      }

      // Nếu là user mới hoặc chưa có data, reset và fetch mới
      if (isNewUser || !profile.username) {
        if (isNewUser) {
          console.log("New user detected, resetting profile state");
          setProfile({
            username: "",
            email: "",
            qr_code: "",
            avatar: "",
          });
          setHasLoadedFromCache(false);
          localStorage.removeItem("userProfile");
        }

        const timer = setTimeout(() => {
          fetchProfile(true); // Force refresh
        }, 200);

        return () => clearTimeout(timer);
      }
    }
  }, [auth.isAuthenticated, auth.user?.profile?.sub]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const accessToken = Cookies.get("accessToken");
      if (!accessToken) {
        toast.error("Invalid login session");
        return;
      }

      // Kiểm tra auth state, nhưng ưu tiên accessToken
      if (!auth.isAuthenticated && !accessToken) {
        toast.error("Please login to update information");
        return;
      }

      if (!profile.username) {
        toast.error("Please enter username");
        return;
      }

      const updateData = {
        username: profile.username,
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/profile/me`,
        {
          method: "PUT",
          headers: {
            accept: "*/*",
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update user information");
      }

      const updatedProfile = await response.json();

      // Update local state với data từ server
      const currentUserId = Cookies.get("userId");
      const newProfileData = {
        username: updatedProfile.username || profile.username,
        email: updatedProfile.email || profile.email,
        qr_code: updatedProfile.qr_code || profile.qr_code,
        avatar: updatedProfile.avatar || profile.avatar,
        userId: currentUserId, // Lưu userId để kiểm tra sau này
      };

      setProfile((prev) => ({
        ...prev,
        ...newProfileData,
      }));

      // Lưu vào localStorage ngay lập tức
      localStorage.setItem("userProfile", JSON.stringify(newProfileData));

      // Đánh dấu đã load từ cache để tránh fetch không cần thiết
      setHasLoadedFromCache(true);

      toast.success("Information updated successfully");
      setIsEditing(false);

      console.log("Profile updated and saved to localStorage:", newProfileData);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update user information"
      );
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Tạo initials từ username
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Avatar Section */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center shadow-2xl border-4 border-red-500/30 overflow-hidden">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt="User Avatar"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback nếu ảnh lỗi
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          {!profile.avatar && (
            <UserCircle className="w-16 h-16 sm:w-20 sm:h-20 text-white" />
          )}
          {profile.username && !profile.avatar && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-2xl sm:text-3xl">
                {getInitials(profile.username)}
              </span>
            </div>
          )}
        </div>

        <div className="text-center mt-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
            {profile.username || "User"}
          </h2>
          <p className="text-white/60 text-sm sm:text-base">
            {profile.email || "No email provided"}
          </p>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center space-x-2 bg-black/40 backdrop-blur-sm text-white hover:text-red-400 px-4 py-2 rounded-xl transition-all duration-300 hover:bg-black/60 border border-red-500/30 hover:border-red-500/50 text-sm sm:text-base"
        >
          <Pencil className="w-4 h-4" />
          <span>{isEditing ? "Cancel" : "Update Profile"}</span>
        </button>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-red-500/20 shadow-2xl shadow-red-500/10"
      >
        <div className="space-y-6">
          {/* Username Field */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-white font-medium text-sm sm:text-base">
              <User className="w-4 h-4 text-red-400" />
              <span>Username</span>
            </label>
            <input
              type="text"
              name="username"
              value={profile.username}
              disabled={!isEditing}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-black/40 backdrop-blur-sm border border-red-500/30 text-white placeholder-white/60 transition-all duration-300 focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              placeholder="Enter your username"
            />
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-white font-medium text-sm sm:text-base">
              <Mail className="w-4 h-4 text-red-400" />
              <span>Email</span>
            </label>
            <input
              type="email"
              name="email"
              value={profile.email}
              disabled
              className="w-full px-4 py-3 rounded-xl bg-black/40 backdrop-blur-sm border border-red-500/30 text-white/60 transition-all duration-300 opacity-50 cursor-not-allowed text-sm sm:text-base"
              placeholder="Your email address"
            />
          </div>

          {/* QR Code Section */}
          {profile.qr_code && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-red-500/30">
                  <img
                    src={profile.qr_code}
                    alt="QR Code"
                    className="w-32 h-32 sm:w-48 sm:h-48 object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          {isEditing && (
            <div className="pt-4">
              <button
                type="submit"
                className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-medium transition-all duration-300 hover:from-red-700 hover:to-red-900 shadow-lg hover:shadow-red-500/25 text-sm sm:text-base"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Logout Button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={async () => {
            try {
              // Clear profile state trước khi logout
              setProfile({
                username: "",
                email: "",
                qr_code: "",
                avatar: "",
              });
              setHasLoadedFromCache(false);

              // Sử dụng global logout function nếu có
              if (window.logoutUser) {
                await window.logoutUser();
                return;
              }

              // Fallback logout logic
              // Clear storage
              sessionStorage.clear();
              localStorage.clear();

              // Call backend logout
              try {
                await authApi.logout();
              } catch (apiError) {
                console.warn("Backend logout failed:", apiError);
              }

              // Clear OIDC session
              try {
                await auth.removeUser();
              } catch (oidcError) {
                console.warn("OIDC user removal failed:", oidcError);
              }

              // Manual Cognito logout
              const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
              const logoutUri = "https://tixcine.vercel.app";
              // const logoutUri = "https://tixcine.vercel.app";
              const cognitoDomain =
                "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

              window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
                logoutUri
              )}`;
            } catch (error) {
              console.error("Logout error:", error);
              // Final fallback: just clear storage and reload
              sessionStorage.clear();
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="inline-flex items-center space-x-2 bg-red-600/90 backdrop-blur-sm text-white hover:bg-red-700 px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-red-500/25 border border-red-500/30 hover:border-red-500/50 text-sm sm:text-base"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default UserProfile;
