'use client';

import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
//import Image from 'next/image';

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

const TicketHistoryPage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'profile' | 'ticket' | 'score'>('ticket');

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
    <div className="min-h-screen flex bg-gray-100">
      {/* Main Content */}
      <div className="flex-1 p-4 md:ml-64">
        {/* Top bar for mobile */}
        <div className="md:hidden flex items-center justify-between mb-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <h1 className="text-lg font-semibold">User Page</h1>
        </div>

        {/* Profile Picture & Tabs */}
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            {/* Total Score */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Total Score</div>
              <div className="text-2xl font-bold text-blue-600">{totalScore.toFixed(1)}</div>
            </div>

            {/* Profile Picture */}
            {/* <Image
              src=""
              alt="Profile"
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg"
            /> */}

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
        {selectedTab === 'profile' && (
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <h2 className="text-lg font-semibold text-red-700 mb-2">User Profile</h2>
            <p className="text-gray-500">This is the profile tab content. Add user info here later.</p>
          </div>
        )}

        {selectedTab === 'ticket' && (
          <div className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-lg font-semibold mb-4 text-red-700">Ticket Purchase History</h2>
            <div className="space-y-4">
              {ticketHistory.map((ticket) => (
                <div
                  key={ticket.id}
                  className="border p-3 rounded-md shadow-sm bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div className="text-base font-medium text-gray-800">{ticket.movieName}</div>
                  <div className="text-sm text-gray-600">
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
          <div className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-lg font-semibold mb-4 text-red-700">Score History</h2>
            <div className="space-y-4">
              {ticketHistory.map((ticket) => (
                <div key={ticket.id} className="flex justify-between items-center p-3 border rounded-md bg-gray-50">
                  <div>
                    <div className="font-medium text-gray-800">{ticket.movieName}</div>
                    <div className="text-sm text-gray-500">{ticket.date}</div>
                  </div>
                  <div className="text-blue-600 font-semibold text-lg">{ticket.score}</div>
                </div>
              ))}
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