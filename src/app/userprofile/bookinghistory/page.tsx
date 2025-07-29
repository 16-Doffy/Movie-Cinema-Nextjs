// import BookingHistoryClient from './BookingHistoryClient';

// Force dynamic rendering to avoid NextRouter error
// export const dynamic = 'force-dynamic';
"use client";

import Image from 'next/image';
import {  Film, Sparkles, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar'; 
import { OrderCard, OrderHistory } from "@/components/features/tickets/TicketCard"; // Import TicketCard component
// import { FilterDropdown } from "@/components/ui/Dropdown";
import BackButton from "@/components/common/BackButton"; // Import BackButtonProps type
import Button from "@/components/common/Button"; // Import Button component
import { toast } from 'react-hot-toast';
import { useAuth } from 'react-oidc-context';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import { date } from 'zod';
import { useRef } from 'react';
import Link from 'next/link';
import { userProfileStyles as styles } from '../../../components/features/users/UserProfile/UserProfile.styles';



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
export { splitDateTime };

export default function BookingHistoryPage() {
  // const [isSidebarOpen, setIsSidebarOpen] = useState(false);// for side bar use
  const router = useRouter();
  const [ticketHistory, setTicketHistory] = useState<OrderHistory[]>([]);
  const [userScore, setTotalScore] = useState<number | null>(null);
  // const [activeTab, setActiveTab] = useState<'upcoming' | 'expired'>('upcoming');
  // const [activeView, setActiveView] = useState<'ticket' | 'point'>('ticket');
  type TabOption = 'history';
  type HistorySubTab = 'upcoming' | 'expired';

  const [activeTab, setActiveTab] = useState<TabOption>('history');
  const [historyTab, setHistoryTab] = useState<HistorySubTab>('upcoming');
  const [isSidebarOpen,] = useState(true);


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

const filteredTickets = historyTab === 'upcoming' ? upcomingTickets : expiredTickets;

// pagination
const [ticketPage, setTicketPage] = useState(1);
const [token, setToken] = useState<string | null>(null);


const pageSizeTicket = 10;

// Add these to your existing states
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const itemsPerPage = 6; // 3x2 grid

useEffect(() => {
  if (typeof window === 'undefined') return;

  const t = Cookies.get('accessToken');
  if (!t) {
    toast.error('Vui lòng đăng nhập để xem thông tin');
    return;
  }

  setToken(t);
}, []);

useEffect(() => {
  if (!token) return;

  // Load initial ticket data since 'history' is the default tab
  loadMoreTickets();
  // Also fetch profile data on initial load
  fetchProfile();
}, [token]);

const loadMoreTickets = async (page: number = 1) => {
  try {
    const res = await fetch(
      `https://benestjs-production.up.railway.app/order/getOrdersByUserId?page=${page}&take=${itemsPerPage}`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    const data = await res.json();

    // Fetch point history for these orders
    const pointRes = await fetch(
      `https://benestjs-production.up.railway.app/history-score/user?page=${ticketPage}&take=${pageSizeTicket}`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    const pointData = await pointRes.json();
    // Create a map of order IDs to score_change
    const pointMap = new Map(
      pointData.data.map((point: any) => [point.order?.id, point.exchange])
    );

    // Update total pages
    setTotalPages(Math.ceil(data.total / itemsPerPage));
    
    // Rest of your mapping code...
    const mapped = data.data.map((order: any) => {
      const ticketId = order.id;
      const price = parseFloat(order.total_prices);
      const startTime = order.schedule?.start_time;
      const endTime = order.schedule?.end_time;
      const { date: startDate, time: startClock } = splitDateTime(startTime);
      const { date: endDate, time: endClock } = splitDateTime(endTime);
      const status = order.status;

      // Get point data for this order
      const pointInfo = pointMap.get(ticketId);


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
        // Add point data
        scoreChange: pointInfo?.toString() ?? '0',

      };
    });

    // Replace instead of append
    setTicketHistory(mapped);
    setCurrentPage(page);
  } catch (err) {
    console.error('Failed to load tickets', err);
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

  if ((historyTab === 'upcoming' || historyTab === 'expired') && ticketHistory.length === 0) {
    loadMoreTickets();
  }
}, [activeTab]);

    
  return (
    

    
    <div className="min-h-screen relative overflow-hidden center bg-gradient-to-br from-primary/8 via-background to-primary/12">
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
    <h4 className="text-2xl md:text-3xl font-bold text-foreground mb-8 md:mb-8">
      User Score: {userScore}
    </h4>
    <div className="flex flex-col gap-4 mb-6">      
        {activeTab === 'history' && (
          <div className="flex justify-center">
            <div className="w-full max-w-md flex rounded-full overflow-hidden shadow-md">
              <div className="w-1/2">
                <Button
                  onClick={() => setHistoryTab('upcoming')}
                  highlighted={historyTab === 'upcoming'}
                  size="order"
                >
                  Upcoming
                </Button>
              </div>
              <div className="w-1/2">
                <Button
                  onClick={() => setHistoryTab('expired')}
                  highlighted={historyTab === 'expired'}
                  size="order"
                >
                  Expired
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
  </div>

  {/* Navigation and Content Layout */}
  <div className="flex flex-col md:flex-row gap-6">
    {/* Sidebar */}
    <div className="md:w-64">
      <div className={`${styles.sidebar} bg-black/40 backdrop-blur-sm rounded-3xl p-6`}>
        <div className={styles.sidebarContent}>
          <h2 className="text-xl font-semibold text-white mb-4">Menu</h2>
          <nav className="flex flex-col gap-2">
            <Link 
              href="/userprofile" 
              className={`${styles.navLink}`}
            >
              Profile
            </Link>            
            <Link 
              href="/userprofile/bookinghistory" 
              className={`${styles.navLink} ${styles.navLinkActive}`}
            >
              Booking History
            </Link>
            <Link 
              href="/userprofile/scorehistory" 
              className={`${styles.navLink}`}
            >
              Score History
            </Link> 
          </nav>
        </div>  
      </div>
    </div>

    {/* Main Content Area */}
    <div className="flex-1">
      {/* Tab Buttons */}
      

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeTab === 'history' && (
          // Ticket History Content
          <>
            {filteredTickets.length === 0 ? (
              <div className="col-span-full text-center text-muted-foreground text-white">
                You have no {historyTab === 'upcoming' ? 'upcoming' : 'expired'} tickets.
              </div>
            ) : (
              filteredTickets.map((ticket) => (
                <OrderCard
                  key={ticket.id}
                  ticket={ticket}
                  onClick={() => handleClick(ticket.id.toString())}
                />
              ))
            )}
          </>
        )}
      </div>

      {/* Pagination Controls - Add this section */}
      {activeTab === 'history' && totalPages > 1 && (
  <div className="flex justify-center gap-2 mt-6">
    {/* Previous Page Button */}
    <button
      onClick={() => loadMoreTickets(currentPage - 1)}
      disabled={currentPage === 1}
      className={`px-3 py-1 rounded-lg ${
        currentPage === 1 
          ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
          : 'bg-primary text-white hover:bg-primary/80'
      }`}
    >
      Previous
    </button>
    
    {/* Page Numbers */}
    <div className="flex gap-2">
      {[...Array(totalPages)].map((_, index) => (
        <button
          key={index + 1}
          onClick={() => loadMoreTickets(index + 1)}
          className={`w-8 h-8 rounded-lg ${
            currentPage === index + 1
              ? 'bg-primary text-white'
              : 'bg-black/40 text-white hover:bg-primary/60'
          }`}
        >
          {index + 1}
        </button>
      ))}
    </div>

    {/* Next Page Button */}
    <button
      onClick={() => loadMoreTickets(currentPage + 1)}
      disabled={currentPage === totalPages}
      className={`px-3 py-1 rounded-lg ${
        currentPage === totalPages
          ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
          : 'bg-primary text-white hover:bg-primary/80'
      }`}
    >
      Next
    </button>
  </div>
)}
    </div>
  </div>
</div>
      </div>
    
  );
}
