import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from 'react-oidc-context';
import Cookies from 'js-cookie';
import { userProfileStyles as styles } from './UserProfile.styles';

const UserProfile: React.FC = () => {
  const [isSidebarOpen,] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const auth = useAuth();
  const [profile, setProfile] = useState({
    username: '',
    email: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!auth.isAuthenticated) {
          toast.error('Vui lòng đăng nhập để xem thông tin');
          return;
        }

        const accessToken = Cookies.get('accessToken');
        if (!accessToken) {
          toast.error('Phiên đăng nhập không hợp lệ');
          return;
        }

        const response = await fetch('https://benestjs-production.up.railway.app/profile', {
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
        }));
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Không thể tải thông tin người dùng');
      }
    };

    fetchProfile();
  }, [auth.isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!auth.isAuthenticated) {
        toast.error('Vui lòng đăng nhập để cập nhật thông tin');
        return;
      }

      const accessToken = Cookies.get('accessToken');
      if (!accessToken) {
        toast.error('Phiên đăng nhập không hợp lệ');
        return;
      }

      if (!profile.username) {
        toast.error('Vui lòng nhập username');
        return;
      }

      const updateData = {
        username: profile.username
      };

      const response = await fetch('https://benestjs-production.up.railway.app/profile/me', {
        method: 'PUT',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Không thể cập nhật thông tin người dùng');
      }

      const updatedProfile = await response.json();
      setProfile(prev => ({ ...prev, ...updatedProfile }));
      toast.success('Cập nhật thông tin thành công');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật thông tin người dùng');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.sidebar} ${isSidebarOpen ? '' : 'hidden'}`}>
        <div className={styles.sidebarContent}>
          <h2 className={styles.sidebarTitle}>Menu</h2>
          <nav className={styles.nav}>
            <Link 
              href="/userprofile" 
              className={`${styles.navLink} ${styles.navLinkActive}`}
            >
              Profile
            </Link>
            <Link 
              href="/userprofile/bookinghistory" 
              className={styles.navLink}
            >
              Booking History
            </Link>
            <Link 
              href="/userprofile/scorehistory" 
              className={styles.navLink}
            >
              Score History
            </Link>
          </nav>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-start">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
            >
              <Pencil className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2" />
              {isEditing ? 'Cancel' : 'Update Profile'}
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="space-y-6">
            <div className={styles.grid}>
              <div>
                <label className={styles.label}>Username</label>
                <input
                  type="text"
                  name="username"
                  value={profile.username}
                  disabled={!isEditing}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>

              <div>
                <label className={styles.label}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  disabled
                  className={styles.input}
                />
              </div>
            </div>

            {/* QR Code Section */}
            {profile.email && (
              <div className={`${styles.qrCodeContainer} flex flex-col items-center`}>
                <h3 className={styles.qrCodeTitle}>Mã QR của bạn</h3>
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(profile.email)}`}
                  alt="QR Code" 
                  className={styles.qrCodeImage}
                />
              </div>
            )}

            {isEditing && (
              <button
                type="submit"
                className={styles.button}
              >
                Save Changes
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;