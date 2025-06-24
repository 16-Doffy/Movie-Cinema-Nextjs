import React from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { UserProfileProps } from './UserProfile.types';
import { userProfileStyles as styles } from './UserProfile.styles';

const UserProfile: React.FC<UserProfileProps> = ({
  profile,
  isEditing,
  isSidebarOpen,
  onSubmit,
  onChange,
  onEditClick
}) => {
  return (
    <div className={styles.wrapper}>
      {/* Sidebar */}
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

      {/* Main Content */}
      <div className={styles.mainContent}>
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-start">
            <button
              onClick={onEditClick}
              className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
            >
              <Pencil className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2" />
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>
          
        </div>
        <form onSubmit={onSubmit} className={styles.form}>
          <div className="space-y-6">
            <div className={styles.grid}>
              <div>
                <label className={styles.label}>Username</label>
                <input
                  type="text"
                  name="username"
                  value={profile.username}
                  disabled
                  className={styles.input}
                />
              </div>
              
              <div>
                <label className={styles.label}>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                />
              </div>

              <div className={styles.fullWidth}>
                <label className={styles.label}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                />
              </div>

              <div>
                <label className={styles.label}>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                />
              </div>

              <div>
                <label className={styles.label}>Birth Date</label>
                <input
                  type="date"
                  name="birthDate"
                  value={profile.birthDate}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input + ' [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100'}
                />
              </div>

              <div>
                <label className={styles.label}>Gender</label>
                <select
                  name="gender"
                  value={profile.gender}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className={styles.label}>Identity Card</label>
                <input
                  type="text"
                  name="identityCard"
                  value={profile.identityCard}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                />
              </div>

              <div className={styles.fullWidth}>
                <label className={styles.label}>Address</label>
                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  disabled={!isEditing}
                  onChange={onChange}
                  className={styles.input}
                />
              </div>
            </div>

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