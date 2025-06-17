"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, CheckCircle, ArrowLeft, Film, Sparkles, Star, Pencil } from 'lucide-react';
import { toast } from 'react-hot-toast';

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
  const [isEditing, setIsEditing] = useState(false);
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
    toast.success('Change information successfully', {
      duration: 1500,
      position: 'top-center',
    });
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements - Hidden on mobile */}
      <div className="hidden md:block">
        <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
          <Film className="h-16 w-16" />
        </div>
        <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
          <Star className="h-12 w-12" />
        </div>
        <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
          <Sparkles className="h-10 w-10" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 md:py-8 relative">
        {/* Back Button */}
        <div className="mb-4 md:mb-8">
          <Link
            href="/"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
          >
            <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>

        {/* Logo Section */}
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 glass-effect-ultra rounded-full mb-4 md:mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
            <Image
              src="/Logo.png"
              alt="TixCiné"
              width={48}
              height={48}
              className="object-contain md:w-[60px] md:h-[60px]"
            />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2">
          Profile
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage your TixCiné account information
          </p>
        </div>
                 <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                  className="text-2xl text-foreground hover:text-foreground/80 transition-colors md:hidden"
                >
                  ☰

                </button>
                
        <div className="flex flex-col md:flex-row relative min-h-[calc(100vh-400px)]">
          {/* Sidebar */}
          <div 
            className={`glass-effect-ultra border-b md:border-r border-primary/20 w-full md:w-64 flex-shrink-0 md:min-h-full ${isSidebarOpen ? '' : 'hidden'}`}
          >
            <div className="p-4 h-full">
              <h2 className="text-xl font-semibold mb-6 text-foreground">Menu</h2>
              <nav className="space-y-4">
                <Link 
                  href="/userprofile" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 bg-primary/20 text-foreground"
                >
                  Profile
                </Link>
                <Link 
                  href="/userprofile/bookinghistory" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 text-foreground"
                >
                  Booking History
                </Link>
                <Link 
                  href="/userprofile/scorehistory" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 text-foreground"
                >
                  Score History
                </Link>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-4 md:p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between gap-4 mb-8">
                
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all duration-300 hover:shadow-lg group text-sm md:text-base"
                >
                  <Pencil className="h-3 w-3 md:h-4 md:w-4 mr-1.5 md:mr-2" />
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-4 md:p-8 rounded-lg glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Username</label>
                      <div className="relative">
                        <input
                          type="text"
                          name="username"
                          value={profile.username}
                          disabled
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                      <div className="relative">
                        <input
                          type="text"
                          name="fullName"
                          value={profile.fullName}
                          disabled={!isEditing}
                          onChange={handleChange}
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        disabled={!isEditing}
                        onChange={handleChange}
                        className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          value={profile.phone}
                          disabled={!isEditing}
                          onChange={handleChange}
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Birth Date</label>
                      <div className="relative">
                        <input
                          type="date"
                          name="birthDate"
                          value={profile.birthDate}
                          disabled={!isEditing}
                          onChange={handleChange}
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Identity Card</label>
                      <div className="relative">
                        <input
                          type="text"
                          name="identityCard"
                          value={profile.identityCard}
                          disabled={!isEditing}
                          onChange={handleChange}
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                      <div className="relative">
                        <select
                          name="gender"
                          value={profile.gender}
                          disabled={!isEditing}
                          onChange={handleChange}
                          className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Address</label>
                    <div className="relative">
                      <input
                        type="text"
                        name="address"
                        value={profile.address}
                        disabled={!isEditing}
                        onChange={handleChange}
                        className="w-full pl-4 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300"
                      />
                    </div>
                  </div>

                  {isEditing && (
                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra border border-primary/30 hover:border-primary/50 focus:border-primary text-foreground transition-all duration-300 bg-primary/20"
                    >
                      Save Changes
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}