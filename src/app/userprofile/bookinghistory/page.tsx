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
import { useRef } from 'react';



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
  // const [isSidebarOpen, setIsSidebarOpen] = useState(false);// for side bar use
  const router = useRouter();
  const [ticketHistory, setTicketHistory] = useState<OrderHistory[]>([]);
  const [pointHistory, setPointHistory] = useState<PointHistory[]>([]);
  const [userScore, setTotalScore] = useState<number | null>(null);
  // const [activeTab, setActiveTab] = useState<'upcoming' | 'expired'>('upcoming');
  // const [activeView, setActiveView] = useState<'ticket' | 'point'>('ticket');
  type TabOption = 'upcoming' | 'expired' | 'point';
  const [activeTab, setActiveTab] = useState<TabOption>('upcoming');


//   const sidebarLinks = [
//   { name: 'Profile', href: '/userprofile', isActive: activePath === '/userprofile' },
//   { name: 'Booking History', href: '/userprofile/bookinghistory', isActive: activePath === '/userprofile/bookinghistory' },
//   { name: 'Score History', href: '/userprofile/scorehistory', isActive: activePath === '/userprofile/scorehistory' },// for later use
// ];

interface DecodedToken {
  account_id: string;
  username: string;
  role_id: number;
  iat: number;
  exp: number;
}
  
const handleClick = (id: string) => {
  // console.log('Navigating to:', `/tickets/${id}`); // for debugging
  router.push(`/tickets/${id}`);
}; 


const now = new Date(); // Current date and time

const upcomingTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) > now);
const expiredTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) <= now);

const isUpcomingEmpty = upcomingTickets.length === 0;
const isExpiredEmpty = expiredTickets.length === 0;
const isPointEmpty = pointHistory.length === 0;

const filteredTickets = activeTab === 'upcoming' ? upcomingTickets : expiredTickets;

// pagination
const [ticketPage, setTicketPage] = useState(1);
const [pointPage, setPointPage] = useState(1);
const [hasMoreTickets, setHasMoreTickets] = useState(true);
const [hasMorePoints, setHasMorePoints] = useState(true);
const [token, setToken] = useState<string | null>(null);


const pageSizeTicket = 10;
const pageSizePoint = 5;

useEffect(() => {
  if (typeof window === 'undefined') return;

  const t = Cookies.get('accessToken');
  if (!t) {
    toast.error('Vui lòng đăng nhập để xem thông tin');
    return;
  }

  setToken(t);
}, []);

const loadMoreTickets = async () => {
  try {
    const res = await fetch(
      `https://benestjs-production.up.railway.app/order/getOrdersByUserId?page=${ticketPage}&take=${pageSizeTicket}`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    const data = await res.json();
    const mapped = data.data.map((order: any) => {
      const ticketId = order.id;
      const price = parseFloat(order.total_prices);
      const startTime = order.schedule?.start_time;
      const endTime = order.schedule?.end_time;
      const { date: startDate, time: startClock } = splitDateTime(startTime);
      const { date: endDate, time: endClock } = splitDateTime(endTime);
      const status = order.status;

      return {
        id: ticketId,
        date: startDate,
        startTime: startClock,
        endTime: endClock,
        rawDate: startTime,
        price,
        score: Math.floor(price / 1000),
        promotion: order.promotion?.title ?? '',
        movieName: order.movie?.name ?? 'Unknown',
        status,
      };
    });

    setTicketHistory(prev => [...prev, ...mapped]);

    if (data.data.length < pageSizeTicket) {
      setHasMoreTickets(false);
    } else {
      setTicketPage(prev => prev + 1);
    }
  } catch (err) {
    console.error('Failed to load tickets', err);
  }
};

const loadMorePoints = async () => {
  try {
    const res = await fetch(
      `https://benestjs-production.up.railway.app/history-score/user?page=${pointPage}&take=${pageSizePoint}`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    const data = await res.json();
    const mapped = data.data.map((entry: any) => {
      const orderDate = entry.order?.order_date;
      const promotionTitle = entry.order?.promotion?.title || '';
      const { date: startDate, time: startTime } = splitDateTime(orderDate);

      return {
        id: entry.id,
        scoreChange: entry.score_change.toString(),
        OrderTime: `${startDate} ${startTime}`,
        rawDate: orderDate,
        promotion: promotionTitle,
      };
    });

    setPointHistory(prev => [...prev, ...mapped]);

    if (data.data.length < pageSizePoint) {
      setHasMorePoints(false);
    } else {
      setPointPage(prev => prev + 1);
    }
  } catch (err) {
    console.error('Failed to load points', err);
  }
};

const fetchProfile = async () => {
  try {
    const res = await fetch(`https://benestjs-production.up.railway.app/profile`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setTotalScore(data.score ?? 0);
  } catch (err) {
    console.error('Failed to fetch profile', err);
  }
};

useEffect(() => {
  if (!token) return; 

  if (activeTab === 'point' && pointHistory.length === 0) {
    fetchProfile();
    loadMorePoints();
  } else if ((activeTab === 'upcoming' || activeTab === 'expired') && ticketHistory.length === 0) {
    loadMoreTickets();
  }
}, [activeTab]);

    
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
        {/* <Sidebar links={sidebarLinks} isSidebarOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}  /> */}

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
            User Score: {userScore}
          </h4> 
          
          <Button
            onClick={() => setActiveTab('point')}
            highlighted={activeTab === 'point'}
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
              {activeTab === 'point' ? (
                <>                 

                  {pointHistory.length === 0 ? (
                    <div className="text-center text-muted-foreground text-white">
                      You have no score history.
                    </div>
                  ) : (
                    <>
                      {pointHistory.map((entry) => (
                        <PointCard key={entry.id} score={entry} />
                      ))}

                      {hasMorePoints && (
                        <div className="flex justify-center mt-4">
                          <button
                            onClick={loadMorePoints}
                            className="px-4 py-2 bg-blue-500 text-white rounded"
                          >
                            Load More
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  {filteredTickets.length === 0 ? (
                    <div className="text-center text-muted-foreground text-white">
                      You have no {activeTab === 'upcoming' ? 'upcoming' : 'expired'} tickets.
                    </div>
                  ) : (
                    <>
                      {filteredTickets.map((ticket) => (
                        <OrderCard
                          key={ticket.id}
                          ticket={ticket}
                          onClick={() => handleClick(ticket.id.toString())}
                        />
                      ))}

                      {hasMoreTickets && (
                        <div className="flex justify-center mt-4">
                          <button
                            onClick={loadMoreTickets}
                            className="px-4 py-2 bg-blue-500 text-white rounded"
                          >
                            Load More
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}