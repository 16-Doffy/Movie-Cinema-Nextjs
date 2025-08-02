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
    qr_code: '', 
  });

  useEffect(() => {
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
        }));
        
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Unable to load user information');
      }
    };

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
      setProfile(prev => ({ ...prev, ...updatedProfile }));
      toast.success('Information updated successfully');
      setIsEditing(false);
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

  return (
    <div className={styles.layoutWrapper}>
      <div className={styles.sidebarContainer}>
        <div className={`${styles.sidebar} ${styles.sidebarWrapper}`}>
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
      </div>

      <div className={styles.mainContent}>
        <div className={styles.actionContainer}>
          <div className={styles.actionButtonsWrapper}>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={styles.actionButton}
            >
              <Pencil className={styles.actionButtonIcon} />
              {isEditing ? 'Cancel' : 'Update Profile'}
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formContent}>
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
        
           {profile.qr_code && ( 
              <div className={styles.qrCodeContainer}>
                <h3 className={styles.qrCodeTitle}>QR Code</h3>
                <img 
                  src={profile.qr_code} 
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