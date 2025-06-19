"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Film, Sparkles, Star } from 'lucide-react';
// import { toast } from 'react-hot-toast';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dropdown } from 'react-bootstrap';
import { Sidebar } from '@/components/layout/Sidebar'; 
// import { TicketInformation } from '@/components/tickets/TicketInformation'; // cua ticket information component
import { TicketCard, TicketCardSeat } from "@/components/features/tickets/TicketCard"; // Import TicketCard component




const ticketHistory: TicketCardSeat[] = [
  {
    id: "1",
    movieTitle: "Inception",
    showtime: "2025-06-21 18:00",
    purchaseDate: "2025-06-18",
    version: "IMAX",
    seat: "B5",
    price: 12.5,
    status: "active",
    score: 85,
  },
  {
    id: "2",
    movieTitle: "Interstellar",
    showtime: "2025-06-22 20:00",
    purchaseDate: "2025-06-17",
    version: "4DX",
    seat: "A3",
    price: 15.0,
    status: "cancelled",
    score: 92,
  },
  {
    id: "3",
    movieTitle: "The Matrix",
    showtime: "2025-06-23 17:00",
    purchaseDate: "2025-06-16",
    version: "2D",
    seat: "C10",
    price: 10.0,
    status: "active",
    score: 78,
  },
];

export default function BookingHistoryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const router = useRouter();
  
  const activePath: string = '/userprofile/bookinghistory'; // Current active path for the sidebar

  const sidebarLinks = [
  { name: 'Profile', href: '/userprofile', isActive: activePath === '/userprofile' },
  { name: 'Booking History', href: '/userprofile/bookinghistory', isActive: activePath === '/userprofile/bookinghistory' },
  { name: 'Score History', href: '/userprofile/scorehistory', isActive: activePath === '/userprofile/scorehistory' },
];

  const filteredTickets = ticketHistory.filter(ticket =>
      filterStatus === 'All' ? true : ticket.status === filterStatus
  );
  const handleClick = (id:string ) => {
    router.push(`/tickets/${id}`); //path to ticket/id 
  };
  const hadTicket = ticketHistory.length;
  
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
            Booking History
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            View your TixCiné booking history
          </p>
        </div>

        <div className="flex flex-col md:flex-row relative min-h-[calc(100vh-400px)]">
          {/* Sidebar */}
          <Sidebar links={sidebarLinks} isSidebarOpen={isSidebarOpen} />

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
                  <h2 className="text-medium font-semibold text-foreground">Ticket Purchase History</h2>
                  <Dropdown onSelect={(eventKey) => {
                    if (eventKey) setFilterStatus(eventKey);
                    }}>
                    <Dropdown.Toggle id="dropdown-basic-button" variant="secondary">
                        Status: {filterStatus}
                    </Dropdown.Toggle>

                    <Dropdown.Menu className="flex space-x-2">
                        <Dropdown.Item eventKey="All">All</Dropdown.Item>
                        <Dropdown.Item eventKey="active">active</Dropdown.Item>
                        <Dropdown.Item eventKey="cancelled">canceled</Dropdown.Item>
                    </Dropdown.Menu>

                    </Dropdown>
                </div>

                {hadTicket === 0 ? (
                  <div className="text-center text-white-500">
                    You have not purchased any tickets yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTickets.map((ticket) => (
                      <TicketCard
                        key={ticket.id}
                        ticket={ticket}
                        onClick={(id) => handleClick(id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}