"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Film, Sparkles, Star, Pencil } from 'lucide-react';
import { toast } from 'react-hot-toast';
import UserProfile, { UserProfileData } from '@/components/features/users/UserProfile';
import BackButton from "@/components/common/BackButton"; // Import BackButtonProps type

interface UserProfile {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  address: string;
  identityCard: string;
}

export default function ProfilePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [profile, setProfile] = useState<UserProfile>({
    username: 'pipikay123',
    fullName: 'PiPiKay',
    email: 'ppk0101@gmail.com',
    phone: '+84 555-123-4567',
    birthDate: '01-01-2003',
    gender: 'Male',
    address: '123 Nguyen Hue Street, Tien Giang, Vietnam',
    identityCard: '123456789' 
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Profile updated:', profile);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#170707' }}>
      {/* Sidebar */}
      <div className={`text-white w-64 flex-shrink-0 ${isSidebarOpen ? '' : 'hidden'}`} style={{ backgroundColor: '#161618' }}>
        <div className="p-4">
          <h2 className="text-xl font-semibold mb-6">Menu</h2>
          <nav className="space-y-4">
            <Link href="/userprofile" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-red-900 bg-red-900">
              Profile
            </Link>
            <Link href="/booking-history" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-red-900">
              Booking History
            </Link>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 md:py-8 relative">
        {/* Back Button */}
        {/* <div className="mb-4 md:mb-8">// old one
          <Link
            href="/"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
          >
            <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div> */}
        <div className="mb-4 md:mb-8">
          <BackButton href="/" label="Go Back" />
        </div>
        
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="text-2xl text-white"
            >
              ☰
            </button>
            <h1 className="text-2xl font-semibold text-white">Update Profile</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-8 rounded-lg shadow-lg" style={{ backgroundColor: '#161618' }}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={profile.username}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Birth Date</label>
                  <input
                    type="date"
                    name="birthDate"
                    value={profile.birthDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Identity Card</label>
                  <input
                    type="text"
                    name="identityCard"
                    value={profile.identityCard}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Gender</label>
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Address</label>
                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded bg-black border border-red-900 text-white focus:outline-none focus:border-red-700"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-900 text-white py-2 px-4 rounded hover:bg-red-800 transition duration-200"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}