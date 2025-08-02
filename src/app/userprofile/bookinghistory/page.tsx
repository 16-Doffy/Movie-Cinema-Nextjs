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
  if (!isoString || typeof isoString !== "string" || !isoString.includes("T")) {
    return { date: "Invalid Date", time: "" };
  }

  const [datePart, timePart] = isoString.split("T"); // e.g., "2025-07-08", "09:13:00.000Z"
  const [year, month, day] = datePart.split("-"); // "2025", "07", "08"
  const formattedDate = `${day}/${month}/${year}`; // "08/07/2025"
  const time = timePart?.substring(0, 5) ?? ""; // "09:13"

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
  
const handleClick = (id:string ) => {
  router.push(`/tickets/${id}`); //padth to ticket/id 
}; 


  const now = new Date(); // Current date and time

const upcomingTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) > now);
const expiredTickets = ticketHistory.filter(ticket => new Date(ticket.rawDate) <= now);

const isUpcomingEmpty = upcomingTickets.length === 0;
const isExpiredEmpty = expiredTickets.length === 0;
const isPointEmpty = pointHistory.length === 0;

const filteredTickets = activeTab === 'upcoming' ? upcomingTickets : expiredTickets;
  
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

  const fetchAllData = async () => {
    try {
      const res = await fetch(`https://benestjs-production-shu.up.railway.app/profile`, {
        method: 'GET',
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${token}`,
        },
      });

      // point history
      const mappedPoints: PointHistory[] = pointData.data.map((entry: any) => {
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

      // mapping based on tab
      if (activeTab === 'point') {
        setPointHistory(mappedPoints);
      } else {
        setTicketHistory(mappedOrders);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Unable to load user data. Please try again later.');
    }
  };

  fetchAllData();
}, [activeTab]);

<<<<<<< HEAD
  
=======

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
    
>>>>>>> 4bfca8f598083e92edca3319fb8bda9e11f04be6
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
          {/* <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2">
            Booking History
          </h1> */}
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
                // ⭐ Point History View
                isPointEmpty ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have no point history yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pointHistory.map((entry) => (
                      <PointCard key={entry.id} score={entry} />
                    ))}
                  </div>
                )
              ) : (
                // 🎟 Ticket History View
                filteredTickets.length === 0 ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have no {activeTab === 'upcoming' ? 'upcoming' : 'expired'} tickets.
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
              )}
            </div>
          </div>
        </div>
<<<<<<< HEAD
=======
      )}
      {/* End of Pagination Controls */}
  </div>

  {/* Navigation and Content Layout */}
  <div className={styles.layoutWrapper}>
    {/* Sidebar */}
    <div className={styles.sidebarContainer}>
      <div className={`${styles.sidebar} ${styles.sidebarWrapper}`}>
        <div className={styles.sidebarContent}>
          <h2 className={styles.sidebarTitle}>Menu</h2>
          <nav className={styles.nav}>
            <Link 
              href="/userprofile" 
              className={styles.navLink}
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
              className={styles.navLink}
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
>>>>>>> 4bfca8f598083e92edca3319fb8bda9e11f04be6
      </div>
    
  );
}
