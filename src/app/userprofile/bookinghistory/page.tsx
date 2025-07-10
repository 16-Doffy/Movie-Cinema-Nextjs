// import BookingHistoryClient from './BookingHistoryClient';

// Force dynamic rendering to avoid NextRouter error
// export const dynamic = 'force-dynamic';
"use client";

import Image from 'next/image';
import {  Film, Sparkles, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar'; 
import { OrderCard, OrderHistory, PointCard, PointHistory } from "@/components/features/tickets/TicketCard"; // Import TicketCard component
// import { FilterDropdown } from "@/components/ui/Dropdown";
import BackButton from "@/components/common/BackButton"; // Import BackButtonProps type
import Button from "@/components/common/Button"; // Import Button component
import { toast } from 'react-hot-toast';
import { useAuth } from 'react-oidc-context';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import { date } from 'zod';



const splitDateTime = (isoString: string): { date: string; time: string } => {
  if (!isoString || typeof isoString !== 'string' || !isoString.includes("T")) {
    return { date: "Invalid Date", time: "" };
  }

  const [datePart, timePart] = isoString.split("T"); // e.g., "2025-07-08", "09:13:00.000Z"
  const [year, month, day] = datePart.split("-");     // "2025", "07", "08"
  const formattedDate = `${day}/${month}/${year}`;    // "08/07/2025"
  const time = timePart?.substring(0, 5) ?? "";        // "09:13"

  return { date: formattedDate, time };
};

export default function BookingHistoryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const activePath: string = '/userprofile/bookinghistory'; // Current active path for the sidebar
  const [ticketHistory, setTicketHistory] = useState<OrderHistory[]>([]);
  const [pointHistory, setPointHistory] = useState<PointHistory[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'expired'>('upcoming');
  const [activeView, setActiveView] = useState<'ticket' | 'point'>('ticket');


  const sidebarLinks = [
  { name: 'Profile', href: '/userprofile', isActive: activePath === '/userprofile' },
  { name: 'Booking History', href: '/userprofile/bookinghistory', isActive: activePath === '/userprofile/bookinghistory' },
  { name: 'Score History', href: '/userprofile/scorehistory', isActive: activePath === '/userprofile/scorehistory' },// for later use
];

interface DecodedToken {
  account_id: string;
  username: string;
  role_id: number;
  iat: number;
  exp: number;
}

  
  const handleClick = (id:string ) => {
    router.push(`/tickets/${id}`); //padth to ticket/id 
  };
  const hadTicket = ticketHistory.length;


const now = new Date(); // Current date and time

const filteredTickets = ticketHistory.filter((ticket) => {

  const movieStart = new Date(ticket.rawDate);

  return activeTab === 'upcoming'
    ? movieStart > now // Upcoming tickets 
    : movieStart <= now; // Expired tickets
});
  
// use for real api call
  useEffect(() => {
  if (typeof window === 'undefined') return;

  const token = Cookies.get('accessToken');
  if (!token) {
    toast.error('Vui lòng đăng nhập để xem thông tin');
    return;
  }

  const decodedToken: DecodedToken = jwtDecode(token);
  const userID = decodedToken.account_id;

  if (activeView === 'ticket') {
    const fetchOrders = async () => {
      try {
        const response = await fetch(`https://benestjs-production.up.railway.app/order/getOrdersByUserId`, {
          method: 'GET',
          headers: {
            'accept': '*/*',
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch orders');
        }

        const data = await response.json();

        const mapped: OrderHistory[] = data.data.map((order: any) => {
          const price = parseFloat(order.total_prices);
          const startTime = order.schedule?.start_time;
          const endTime = order.schedule?.end_time;
          const { date: startDate, time: startClock } = splitDateTime(startTime);
          const { date: endDate, time: endClock } = splitDateTime(endTime);

          return {
            date: startDate,
            startTime: startClock,
            endTime: endClock,
            rawDate: startTime,
            price,
            score: Math.floor(price / 1000),
            promotion: order.promotion?.title ?? "",
            movieName: order.movie?.name ?? "Unknown",
          };
        });

        setTicketHistory(mapped);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast.error('Không thể tải lịch sử vé');
      }
    };

    fetchOrders();
  } else if (activeView === 'point') {
    const fetchPointHistory = async () => {
      try {
        const response = await fetch(`https://benestjs-production.up.railway.app/history-score/user`, {
          method: 'GET',
          headers: {
            'accept': '*/*',
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch point history');
        }

        const data = await response.json();

        const mapped: PointHistory[] = data.data.map((entry: any) => ({
          date: entry.created_at?.split('T')[0] ?? '',
          points: entry.score,
          description: entry.description ?? '',
        }));

        setPointHistory(mapped);
      } catch (error) {
        console.error('Error fetching point history:', error);
        toast.error('Không thể tải lịch sử điểm');
      }
    };

    fetchPointHistory();
  }
}, [activeView]);
  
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
        {/* <div className="mb-4 md:mb-8">
          <BackButton href="/" label="Go Back" />
        </div> */}
        {/* <button 
          onClick={() => setIsSidebarOpen(true)} 
          className="text-2xl text-foreground hover:text-foreground/80 transition-colors"
        >
          ☰ Menu
        </button> */}
        {/* <Button
          onClick={() => setIsSidebarOpen(true)}
          size="order"
        >
          ☰ Menu
        </Button> */}
                    
        {/* Sidebar */}          
        <Sidebar links={sidebarLinks} isSidebarOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}  />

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
          <h4 className="text-2xl md:text-3xl font-bold text-foreground mb-8 md:mb-8 ">
            User Score:
          </h4> 
          {/* <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2">
            Booking History
          </h1> */}
          <Button
            onClick={() => setActiveView('point')}
            highlighted={activeView === 'point'}
            size="order"
          >
            Point History
          </Button>
           
            
          <div className="flex justify-center mb-6 md:mb-8 ">
            <div className="w-full max-w-md flex rounded-full overflow-hidden shadow-md">
                  <div className="w-1/2">
                  <Button
                    onClick={() => setActiveTab('upcoming')}                    
                    size="order"
                    highlighted={activeTab === 'upcoming'}
                  >
                    Upcoming
                  </Button>
                  </div>
                  <div className="w-1/2">
                  <Button
                    onClick={() => setActiveTab('expired')}                    
                    size="order"
                    highlighted={activeTab === 'expired'}
                  >
                    Expired
                  </Button>
                  </div>
                </div>  
            </div>     
        </div>
        {/* <button 
          onClick={() => setIsSidebarOpen(true)} 
          className="text-2xl text-foreground hover:text-foreground/80 transition-colors"
        >
          ☰
        </button> */}

        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0 animate-fade-in-up">
          

          {/* Main Content */}
          <div className="flex-1 p-4 md:p-6">
            <div className="w-full rounded-lg">
              {/* Render content based on activeView */}
              {activeView === 'ticket' ? (
                // 🎟 Ticket History View
                hadTicket === 0 ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have not purchased any tickets yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTickets.map((ticket) => (
                      <OrderCard
                        key={ticket.id}
                        ticket={ticket}
                        onClick={() => handleClick(ticket.id.toString())}
                      />
                    ))}
                  </div>
                )
              ) : (
                // ⭐ Point History View
                pointHistory.length === 0 ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have no point history yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pointHistory.map((entry, index) => (
                      <div
                        key={index}
                        className="bg-white/10 rounded-lg p-4 text-white shadow-sm flex justify-between items-center"
                      >
                        <div>
                          <div className="text-sm font-medium">{entry.promotion}</div>
                          <div className="text-xs text-gray-300">{entry.rawDate}</div>
                        </div>
                        <div className="text-lg font-semibold text-green-400">
                          +{entry.scoreChange}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}