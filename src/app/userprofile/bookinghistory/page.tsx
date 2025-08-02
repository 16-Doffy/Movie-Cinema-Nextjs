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
  
  const [isSidebarOpen,] = useState(true);
  


//   const sidebarLinks = [
//   { name: 'Profile', href: '/userprofile', isActive: activePath === '/userprofile' },
//   { name: 'Booking History', href: '/userprofile/bookinghistory', isActive: activePath === '/userprofile/bookinghistory' },
//   { name: 'Score History', href: '/userprofile/scorehistory', isActive: activePath === '/userprofile/scorehistory' },// for later use
// ];


//for api bug fix
// interface DecodedToken {
//   account_id: string;
//   username: string;
//   role_id: number;
//   iat: number;
//   exp: number;
// }
  
const handleClick = (id: string) => {
  // console.log('Navigating to:', `/tickets/${id}`); // for debugging
  router.push(`/tickets/${id}`);
}; 


const now = new Date(); // Current date and time

const [token, setToken] = useState<string | null>(null);
const [isLoading, setIsLoading] = useState(false);

const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const itemsPerPage = 3; // Changed to 7 to match your API example

const [ticketPage, setTicketPage] = useState(1); // for score history API
const [historyTab, setHistoryTab] = useState<'pending' | 'success' | 'failed'>('success');

// const filteredTickets = historyTab === 'upcoming' ? upcomingTickets : expiredTickets;


// const upcomingTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) > now);
// const expiredTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) <= now);

// const isUpcomingEmpty = upcomingTickets.length === 0;
// const isExpiredEmpty = expiredTickets.length === 0;

// const filteredTickets = historyTab === 'upcoming' ? upcomingTickets : expiredTickets;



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

  const fetchProfile = async () => {
    try {
      const res = await fetch(`https://benestjs-production-shu.up.railway.app/profile`, {
        method: 'GET',
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setTotalScore(data.score ?? 0);
    } catch (err) {
      console.error('Failed to fetch profile', err);
    }
  };

  fetchProfile();
}, [token]);


const fetchTickets = async (type: 'pending' | 'success' | 'failed', page: number = 1) => {
  if (!token) return;

  try {
    setIsLoading(true);

    const url = `https://benestjs-production-shu.up.railway.app/order/getOrdersByUserId?page=${page}&take=${itemsPerPage}&status=${type}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    
    // Update pagination info
    setCurrentPage(data.meta.page);
    setTotalPages(data.meta.totalPages);

    // Fetch point history
    const pointRes = await fetch(
      `https://benestjs-production-shu.up.railway.app/history-score/user?page=${page}&take=${itemsPerPage}`,
      {
        method: 'GET',
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const pointData = await pointRes.json();
    const pointMap = new Map(
      pointData.data.map((point: any) => [
        point.order?.id, 
        {
          scoreChange: point.score_change,
          exchangePoints: point.order?.promotion?.exchange
        }
      ])
    );

    // const mapped = data.data.map((order: any) => ({
    //   id: order.id,
    //   date: splitDateTime(order.schedule?.start_time).date,
    //   startTime: splitDateTime(order.schedule?.start_time).time,
    //   endTime: splitDateTime(order.schedule?.end_time).time,
    //   rawDate: order.schedule?.start_time,
    //   price: parseFloat(order.total_prices),
    //   score: Math.floor(parseFloat(order.total_prices) / 1000),
    //   promotion: order.promotion?.title ?? '',
    //   movieName: order.movie?.name ?? 'Unknown',
    //   status: order.status,
    //   scoreChange: pointMap.get(order.id),
    // }));
    const mapped = data.data.map((order: any) => {
    const pointInfo = pointMap.get(order.id) as { scoreChange?: number; exchangePoints?: number } | undefined;
    return {
      id: order.id,
      date: splitDateTime(order.schedule?.start_time).date,
      startTime: splitDateTime(order.schedule?.start_time).time,
      endTime: splitDateTime(order.schedule?.end_time).time,
      rawDate: order.schedule?.start_time,
      price: parseFloat(order.total_prices),
      // score: Math.floor(parseFloat(order.total_prices) / 1000),
      promotion: order.promotion?.title ?? '',
      movieName: order.movie?.name ?? 'Unknown',
      status: order.status,
      score: pointInfo?.scoreChange?.toString() ?? '0',
      exchangePoints: pointInfo?.exchangePoints ?? 0,
    };
  });

    setTicketHistory(mapped);
  } catch (err) {
    console.error(`Failed to load ${type} tickets:`, err);
    toast.error('Failed to load tickets. Please try again.');
  } finally {
    setIsLoading(false);
  }
};



useEffect(() => {
  if (!token) return;
  fetchTickets(historyTab, 1); // Reset to page 1 when tab changes
}, [token, historyTab]); // Add historyTab as dependency
    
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
              <div className="w-1/3">
                <Button
                  onClick={() => setHistoryTab('pending')}
                  highlighted={historyTab === 'pending'}
                  size="order"
                >
                  Pending
                </Button>
              </div>
              <div className="w-1/3">
                <Button
                  onClick={() => setHistoryTab('success')}
                  highlighted={historyTab === 'success'}
                  size="order"
                >
                  Success
                </Button>
              </div>
              <div className="w-1/3">
                <Button
                  onClick={() => setHistoryTab('failed')}
                  highlighted={historyTab === 'failed'}
                  size="order"
                >
                  Failed
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Pagination Controls */}
      {activeTab === 'history' && totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {/* Previous Page Button */}
          <button
            onClick={() => fetchTickets(historyTab, currentPage - 1)}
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
            {(() => {
              const pages = [];
              if (totalPages <= 5) {
                // If 5 or fewer pages, show all
                for (let i = 1; i <= totalPages; i++) {
                  pages.push(i);
                }
              } else {
                // Always show first page
                pages.push(1);
                
                if (currentPage > 3) {
                  pages.push('...');
                }
                
                // Show current page and neighbors
                for (let i = Math.max(2, currentPage - 1); i <= Math.min(currentPage + 1, totalPages - 1); i++) {
                  pages.push(i);
                }
                
                if (currentPage < totalPages - 2) {
                  pages.push('...');
                }
                
                // Always show last page
                pages.push(totalPages);
              }

              return pages.map((page, index) => 
                page === '...' ? (
                  <span key={`ellipsis-${index}`} className="px-2 text-white">...</span>
                ) : (
                  <button
                    key={page}
                    onClick={() => fetchTickets(historyTab, page as number)}
                    className={`w-8 h-8 rounded-lg ${
                      currentPage === page
                        ? 'bg-primary text-white'
                        : 'bg-black/40 text-white hover:bg-primary/60'
                    }`}
                  >
                    {page}
                  </button>
                )
              );
            })()}
          </div>

          {/* Next Page Button */}
          <button
            onClick={() => fetchTickets(historyTab, currentPage + 1)}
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
      {/* End of Pagination Controls */}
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
          <>
            {ticketHistory.length === 0 ? (
              <div className="col-span-full text-center text-muted-foreground text-white">
                You have no {
                  historyTab === 'pending' ? 'pending' : 
                  historyTab === 'success' ? 'successful' : 
                  'failed'
                } tickets.
              </div>
            ) : (
              ticketHistory.map((ticket) => (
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

      
    </div>
    
  </div>
  
</div>
      </div>
    
  );
}
