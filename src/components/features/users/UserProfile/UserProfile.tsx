import React, { useState, useEffect } from 'react';
import { Pencil, User, Mail, QrCode, UserCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from 'react-oidc-context';
import Cookies from 'js-cookie';

const UserProfile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const auth = useAuth();
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    qr_code: '',
    avatar: '', // Thêm avatar field
  });

  const fetchProfile = async () => {
    try {
      if (!auth.isAuthenticated) {
        toast.error('Please login to view information');
        return;
      }

      const accessToken = Cookies.get('accessToken');
      if (!accessToken) {
        toast.error('Invalid login session');
        return;
      }

      const response = await fetch('https://benestjs-production-shu.up.railway.app/profile', {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const data = await response.json();
      setProfile(prev => ({
        ...prev,
        email: data.email,
        username: data.username,
        qr_code: data.qr_code,
        avatar: data.avatar || '', // Thêm avatar từ API
      }));
      
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Unable to load user information');
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [auth.isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!auth.isAuthenticated) {
        toast.error('Please login to update information');
        return;
      }

      const accessToken = Cookies.get('accessToken');
      if (!accessToken) {
        toast.error('Invalid login session');
        return;
      }

      if (!profile.username) {
        toast.error('Please enter username');
        return;
      }

      const updateData = {
        username: profile.username
      };

      const response = await fetch('https://benestjs-production-shu.up.railway.app/profile/me', {
        method: 'PUT',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Unable to update user information');
      }

      const updatedProfile = await response.json();
      
      // Update local state với data từ server
      setProfile(prev => ({ 
        ...prev, 
        username: updatedProfile.username || profile.username,
        email: updatedProfile.email || prev.email,
        qr_code: updatedProfile.qr_code || prev.qr_code,
        avatar: updatedProfile.avatar || prev.avatar,
      }));
      
      toast.success('Information updated successfully');
      setIsEditing(false);
      
      // Refresh data từ server để đảm bảo sync
      setTimeout(() => {
        fetchProfile();
      }, 500);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error instanceof Error ? error.message : 'Unable to update user information');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Tạo initials từ username
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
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
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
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
            {profile.username || 'User'}
          </h2>
          <p className="text-white/60 text-sm sm:text-base">
            {profile.email || 'No email provided'}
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
          <span>{isEditing ? 'Cancel' : 'Update Profile'}</span>
        </button>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-red-500/20 shadow-2xl shadow-red-500/10">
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
              <div className="flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-red-400" />
                <h3 className="text-white font-semibold text-lg sm:text-xl">QR Code</h3>
              </div>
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
    </div>
  );
};

export default UserProfile;