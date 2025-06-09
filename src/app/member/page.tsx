'use client';

import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import "../globals.css";
import { useRouter } from 'next/navigation';

type Ticket = {
  id: number;
  movieName: string;
  date: string;
  time: string;
  seats: string[];
  theater: string;
  version: string;
  score: number;
};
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

const TicketHistoryPage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'profile' | 'ticket' | 'score'>('ticket');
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
    const router = useRouter();
    
    
    const handleClick = (id:string ) => {
    router.push(`/tickets/${id}`); // Replace with your target path
  };

  const ticketHistory: Ticket[] = [
    {
      id: 1,
      movieName: 'Guardians of the Cosmos',
      date: '2024-06-10',
      time: '18:30',
      seats: ['A1', 'A2'],
      theater: 'TX Cine - London',
      version: '2D',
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
      score: 4.0,
    },
  ];

  const totalScore = ticketHistory.reduce((sum, ticket) => sum + ticket.score, 0);

  return (
    <div className="flex-1 overflow-auto p-6 bg-background" >
      {/* Main Content */}
      <div className="w-full sm:w-2/3 lg:w-1/3 mx-auto">
        {/* Top bar for mobile */}
        {/* <div className="md:hidden flex items-center justify-between mb-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <h1 className="text-lg font-semibold">User Page</h1>
        </div> */}

        {/* Profile Picture & Tabs */}
        <div className="flex-1 overflow-auto p-6">
          <div className="w-full sm:w-2/3 lg:w-1/3 mx-auto">
            {/* Total Score */}
            <div className="text-center">
              <div className="text-sm text-white-500">Total Score</div>
              <div className="text-2xl font-bold text-white-600">{totalScore.toFixed(1)}</div>
            </div>

            {/* Profile Picture */}
            <div className="flex flex-col items-center space-y-1">
              <Image
                src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iNDAiIGZpbGw9IndoaXRlIiAvPjwvc3ZnPg=="
                alt="Profile"
                width={80}
                height={80}
                className="rounded-full border-4 border-white shadow-lg"
              />
            </div>
           

            {/* Tabs */}
            <div className="flex flex-col items-center space-y-1">
              <button
                className={`text-sm font-semibold ${selectedTab === 'profile' ? 'text-red-600' : 'text-gray-400'}`}
                onClick={() => setSelectedTab('profile')}
              >
                Profile
              </button>
              <button
                className={`text-sm font-semibold ${selectedTab === 'ticket' ? 'text-red-600' : 'text-gray-400'}`}
                onClick={() => setSelectedTab('ticket')}
              >
                Ticket Purchase History
              </button>
              <button
                className={`text-sm font-semibold ${selectedTab === 'score' ? 'text-red-600' : 'text-gray-400'}`}
                onClick={() => setSelectedTab('score')}
              >
                Score History
              </button>
            </div>
          </div>
        </div>

        {/* TAB CONTENT */}
        {/* {selectedTab === 'profile' && (
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <h2 className="text-lg font-semibold text-red-700 mb-2">User Profile</h2>
            <p className="text-gray-500">This is the profile tab content. Add user info here later.</p>
          </div>
        )} */}

        {selectedTab === 'ticket' && (
          <div className=" rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border">
            <h2 className="text-lg font-semibold mb-4 text-foreground">Ticket Purchase History</h2>
            <div className="space-y-4">
              {ticketHistory.map((ticket) => (
                <div
                  key={ticket.id} onClick={() => handleClick(ticket.id)}
                  className="border p-3 rounded-md shadow-sm bg-background"
                >
                  <div className="text-base font-medium ">{ticket.movieName}</div>
                  <div className="text-sm">
                    <p><strong>Date:</strong> {ticket.date}</p>
                    <p><strong>Time:</strong> {ticket.time}</p>
                    <p><strong>Seats:</strong> {ticket.seats.join(', ')}</p>
                    <p><strong>Theater:</strong> {ticket.theater}</p>
                    <p><strong>Version:</strong> {ticket.version}</p>
                    <p><strong>Score:</strong> {ticket.score}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'score' && (
          <div className="rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border">
            <h2 className="text-lg font-semibold mb-4 text-foreground">Score History</h2>
            <div className="space-y-4">
              {ticketHistory.map((ticket) => (
                <div key={ticket.id} className="flex justify-between items-center p-3 border rounded-md bg-background">
                  <div>
                    <div className="font-medium ">{ticket.movieName}</div>
                    <div className="text-sm ">{ticket.date}</div>
                  </div>
                  <div className="text-blue-600 font-semibold text-lg">{ticket.score}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'profile' && (
          <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto">
          {/* <div className="flex items-center gap-4 mb-8">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="text-2xl text-white"
            >
              ☰
            </button>
            <h1 className="text-2xl font-semibold text-white">Update Profile</h1>
          </div> */}

          <form onSubmit={handleSubmit} className=" rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border" >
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
        )}


      </div>
    </div>
  );
};

export default TicketHistoryPage;
// This code defines a user page with a sidebar and tabs for profile, ticket history, and score history.
// The sidebar can be toggled on mobile, and the content is responsive.