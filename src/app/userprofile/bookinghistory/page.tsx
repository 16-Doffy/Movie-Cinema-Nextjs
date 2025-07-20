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


// code for dynamic scrolling 

const [pointPage, setPointPage] = useState(1);
const [ticketPage, setTicketPage] = useState(1);
const [hasMorePoints, setHasMorePoints] = useState(true);
const [hasMoreTickets, setHasMoreTickets] = useState(true);
const [loadingPoints, setLoadingPoints] = useState(false);
const [loadingTickets, setLoadingTickets] = useState(false);

// score history loading
const loadMorePoints = async (token: string, page: number) => {
  let didCancel = false;

  setLoadingPoints(true);

  try {
    const res = await fetch(
      `https://benestjs-production.up.railway.app/history-score/user?page=${page}&take=10`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) throw new Error('Failed to fetch point history');
    const data = await res.json();

    if (didCancel) return;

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
    setPointPage(prev => prev + 1);
    if (mapped.length < 10) setHasMorePoints(false);
  } catch (err) {
    if (!didCancel) {
      console.error(err);
      toast.error('Không thể tải lịch sử điểm.');
    }
  } finally {
    if (!didCancel) setLoadingPoints(false);
  }

  return () => {
    didCancel = true;
  };
};


// ticket history loading
const loadMoreTickets = async (token: string, page: number) => {
  let didCancel = false;

  setLoadingTickets(true);

  try {
    const res = await fetch(
      `https://benestjs-production.up.railway.app/order/getOrdersByUserId?page=${page}&take=10`,
      {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) throw new Error('Failed to fetch ticket history');
    const data = await res.json();

    if (didCancel) return;

    const mapped = data.data.map((order: any) => {
      const ticketId = order.id;
      const price = parseFloat(order.total_prices);
      const startTime = order.schedule?.start_time;
      const endTime = order.schedule?.end_time;
      const { date: startDate, time: startClock } = splitDateTime(startTime);
      const { date: endDate, time: endClock } = splitDateTime(endTime);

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
      };
    });

    setTicketHistory(prev => [...prev, ...mapped]);
    setTicketPage(prev => prev + 1);
    if (mapped.length < 10) setHasMoreTickets(false);
  } catch (err) {
    if (!didCancel) {
      console.error(err);
      toast.error('Không thể tải lịch sử vé.');
    }
  } finally {
    if (!didCancel) setLoadingTickets(false);
  }

  return () => {
    didCancel = true;
  };
};


useEffect(() => {
  if (typeof window === 'undefined') return;

  const token = Cookies.get('accessToken');
  if (!token) {
    toast.error('Vui lòng đăng nhập để xem thông tin');
    return;
  }

  const decodedToken: DecodedToken = jwtDecode(token);
  const userID = decodedToken.account_id;

  const fetchProfile = async () => {
    fetch(`https://benestjs-production.up.railway.app/profile`, {
          method: 'GET',
          headers: {
            'accept': '*/*',
            'Authorization': `Bearer ${token}`,
          },
        })
  };

  fetchProfile();

  // Reset paging when activeTab changes
  if (activeTab === 'point') {
    setPointHistory([]);
    setPointPage(1);
    setHasMorePoints(true);
    loadMorePoints(token, 1);
  } else {
    setTicketHistory([]);
    setTicketPage(1);
    setHasMoreTickets(true);
    loadMoreTickets(token, 1);
  }
}, [activeTab]);

// second useEffect for dynamic scrooling
const pointRef = useRef<HTMLDivElement | null>(null);
const ticketRef = useRef<HTMLDivElement | null>(null);

useEffect(() => {
  const token = Cookies.get('accessToken');
  if (!token) return;

  const targetRef = activeTab === 'point' ? pointRef : ticketRef;
  if (!targetRef.current) return;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      if (activeTab === 'point' && hasMorePoints && !loadingPoints) {
        loadMorePoints(token, pointPage);
      }

      if (activeTab !== 'point' && hasMoreTickets && !loadingTickets) {
        loadMoreTickets(token, ticketPage);
      }
    }
  });

  observer.observe(targetRef.current);

  return () => {
    observer.disconnect();
  };
}, [
  pointPage,
  ticketPage,
  activeTab,
  hasMorePoints,
  hasMoreTickets,
  loadingPoints,
  loadingTickets
]);
  
// use for real api call, non dynamic scrolling 
//   useEffect(() => {
//   if (typeof window === 'undefined') return;

//   const token = Cookies.get('accessToken');
//   if (!token) {
//     toast.error('Vui lòng đăng nhập để xem thông tin');
//     return;
//   }

//   const decodedToken: DecodedToken = jwtDecode(token);
//   const userID = decodedToken.account_id;

//   const fetchAllData = async () => {
//     try {
//       const [ordersRes, pointRes, profileRes] = await Promise.all([
//         fetch(`https://benestjs-production.up.railway.app/order/getOrdersByUserId`, {
//           method: 'GET',
//           headers: {
//             'accept': '*/*',
//             'Authorization': `Bearer ${token}`,
//           },
//         }),
//         fetch(`https://benestjs-production.up.railway.app/history-score/user`, {
//           method: 'GET',
//           headers: {
//             'accept': '*/*',
//             'Authorization': `Bearer ${token}`,
//           },
//         }),
//         fetch(`https://benestjs-production.up.railway.app/profile`, {
//           method: 'GET',
//           headers: {
//             'accept': '*/*',
//             'Authorization': `Bearer ${token}`,
//           },
//         }),
//       ]);

//       if (!ordersRes.ok || !pointRes.ok || !profileRes.ok) {
//         throw new Error('One or more requests failed');
//       }

//       const [ordersData, pointData, profileData] = await Promise.all([
//         ordersRes.json(),
//         pointRes.json(),
//         profileRes.json()
//       ]);
      
//       const totalScore = profileData.score ?? 0;
//       setTotalScore(totalScore);

//       //  orders history
//       const mappedOrders: OrderHistory[] = ordersData.data.map((order: any) => {
//         const price = parseFloat(order.total_prices);
//         const startTime = order.schedule?.start_time;
//         const endTime = order.schedule?.end_time;
//         const { date: startDate, time: startClock } = splitDateTime(startTime);
//         const { date: endDate, time: endClock } = splitDateTime(endTime);

//         return {
//           date: startDate,
//           startTime: startClock,
//           endTime: endClock,
//           rawDate: startTime,
//           price,
//           score: Math.floor(price / 1000),
//           promotion: order.promotion?.title ?? '',
//           movieName: order.movie?.name ?? 'Unknown',
//         };
//       });

//       // point history
//       const mappedPoints: PointHistory[] = pointData.data.map((entry: any) => {
//         const orderDate = entry.order?.order_date;
//         const promotionTitle = entry.order?.promotion?.title || '';
//         const { date: startDate, time: startTime } = splitDateTime(orderDate);

//         return {
//           id: entry.id,
//           scoreChange: entry.score_change.toString(),
//           OrderTime: `${startDate} ${startTime}`,
//           rawDate: orderDate,
//           promotion: promotionTitle,
//         };
//       });

//       // mapping based on tab
//       if (activeTab === 'point') {
//         setPointHistory(mappedPoints);
//       } else {
//         setTicketHistory(mappedOrders);
//       }
//     } catch (error) {
//       console.error('Error fetching data:', error);
//       toast.error('Unable to load user data. Please try again later.');
//     }
//   };

//   fetchAllData();
// }, [activeTab]);

  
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
              {/* Old history tabs view */}
              {/* {activeTab === 'point' ? (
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
              )} */}

              {/* New dynamic scrolling view */}
              {activeTab === 'point' ? (
                isPointEmpty ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have no point history yet.
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {pointHistory.map((entry) => (
                        <PointCard key={entry.id} score={entry} />
                      ))}
                    </div>

                    {/* Infinite scroll trigger element */}
                    <div ref={pointRef} className="h-10" />

                    {/* Optional loading message */}
                    {loadingPoints && (
                      <div className="text-center text-sm text-muted-foreground">
                        Đang tải thêm dữ liệu...
                      </div>
                    )}

                    {/* Optional "end" message */}
                    {!hasMorePoints && (
                      <div className="text-center text-sm text-muted-foreground">
                        Bạn đã xem hết lịch sử điểm.
                      </div>
                    )}
                  </>
                )
              ) : (
                filteredTickets.length === 0 ? (
                  <div className="text-center text-muted-foreground text-white">
                    You have no {activeTab === 'upcoming' ? 'upcoming' : 'expired'} tickets.
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {filteredTickets.map((ticket) => (
                        <OrderCard
                          key={ticket.id}
                          ticket={ticket}
                          onClick={() =>
                          {
                            // console.log('Clicked ticket:', ticket.id);
                            handleClick(ticket.id.toString());
                          } }
                        />
                      ))}
                    </div>

                    <div ref={ticketRef} className="h-10" />

                    {loadingTickets && (
                      <div className="text-center text-sm text-muted-foreground">
                        Đang tải thêm vé...
                      </div>
                    )}

                    {!hasMoreTickets && (
                      <div className="text-center text-sm text-muted-foreground">
                        Bạn đã xem hết lịch sử vé.
                      </div>
                    )}
                  </>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}