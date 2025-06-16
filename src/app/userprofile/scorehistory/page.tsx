"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, CheckCircle, ArrowLeft, Film, Sparkles, Star } from 'lucide-react';
// import { toast } from 'react-hot-toast';

type Ticket = {
  id: number;
  movieName: string;
  date: string;
  time: string;
  seats: string[];
  theater: string;
  version: string;
  status: string;
  score: number;
};

export default function ScoreHistoryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
const [selectedOption, setSelectedOption] = useState('Medium');

const ticketHistory: Ticket[] = [
    {
      id: 1,
      movieName: 'Guardians of the Cosmos',
      date: '2024-06-10',
      time: '18:30',
      seats: ['A1', 'A2'],
      theater: 'TX Cine - London',
      version: '2D',
      status: 'Booked',
      score: 4.5,
    },
    {
      id: 2,
      movieName: 'The Last Sorcerer',
      date: '2023-09-15',
      time: '20:00',
      seats: ['B5'],
      theater: 'TX Cine - Manchester',
      version: '3D',
      status: 'Cancelled',
      score: 4.0,
    },
  ];

  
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
            Score History
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            View your TixCiné score history
          </p>
        </div>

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
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 text-foreground"
                >
                  Profile
                </Link>
                <Link 
                  href="/userprofile/updateprofile" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 text-foreground"
                >
                  Update Profile
                </Link>
                <Link 
                  href="/userprofile/bookinghistory" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10  text-foreground"
                >
                  Booking History
                </Link>
                <Link 
                  href="/userprofile/scorehistory" 
                  className="block py-2.5 px-4 rounded transition duration-200 hover:bg-primary/10 bg-primary/20 text-foreground"
                >
                  Score History
                </Link>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-4 md:p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                  className="text-2xl text-foreground hover:text-foreground/80 transition-colors md:hidden"
                >
                  ☰
                </button>
              </div>
              {/* Bắt đầu code ở đây */}
              <div className="rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-foreground">Score History</h2>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-1">
                      <input 
                        type="radio"
                        name="size"
                        value="Regular"
                        checked={selectedOption === 'Regular'}
                        onChange={(e) => setSelectedOption(e.target.value)}
                      />
                      <span>Add</span>
                    </label>
                    <label className="flex items-center space-x-1">
                      <input
                        type="radio"
                        name="size"
                        value="Medium"
                        checked={selectedOption === 'Medium'}
                        onChange={(e) => setSelectedOption(e.target.value)}
                      />
                      <span>Use</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  {ticketHistory.map((ticket) => (
                    <div key={ticket.id} className="flex justify-between items-center p-3 border rounded-md bg-background">
                      <div>
                        <div className="font-medium">{ticket.movieName}</div>
                        <div className="text-sm">{ticket.date}</div>
                      </div>
                      <div className="text-blue-600 font-semibold text-lg">{ticket.score}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}