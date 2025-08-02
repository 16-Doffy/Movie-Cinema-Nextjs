"use client";

import Image from "next/image";
import { Film, Sparkles, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  TicketCard,
  OrderHistory,
} from "@/components/features/tickets/TicketCard"; // Import TicketCard component
// import { FilterDropdown } from "@/components/ui/Dropdown";
import { fetchOrders } from "./api-test"; // Import the API function to fetch orders
import BackButton from "@/components/common/BackButton"; // Import BackButtonProps type
import Button from "@/components/common/Button"; // Import Button component
import { toast } from "react-hot-toast";
import { useAuth } from "react-oidc-context";
import Cookies from "js-cookie";

const formatDate = (isoString: string): string => {
  return isoString.split("T")[0]; // returns "2025-06-23"
};

export default function ScoreHistoryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const accessToken = ""; // test access token, replace with actual token logic
  const activePath: string = "/userprofile/bookinghistory"; // Current active path for the sidebar
  const [ticketHistory, setTicketHistory] = useState<OrderHistory[]>([]);
  const [activeTab, setActiveTab] = useState<"upcoming" | "expired">(
    "upcoming"
  );
  const hadTicket = ticketHistory.length;

  // use for real api call
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = Cookies.get("accessToken");
    if (!token) {
      toast.error("Vui lòng đăng nhập để xem lịch sử vé");
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await fetch(
          "https://benestjs-production.up.railway.app/order/getorderbyUserID/798fdb86-cfe1-4971-9ab6-c889c38f2212?sortOrder=ASC&limit=10&page=1",
          {
            method: "GET",
            headers: {
              accept: "*/*",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await response.json();

        const mapped: OrderHistory[] = data.data.map((order: any) => {
          const price = parseFloat(order.total_prices);
          return {
            id: order.id,
            date: formatDate(order.order_date),
            rawDate: order.order_date,
            price,
            score: Math.floor(price / 1000), // 1 point per 1000 units
            status: order.status,
            promotion: order.promotion?.title ?? "",
            movieName: order.orderDetails?.[0]?.movie?.name ?? "Unknown",
          };
        });

        setTicketHistory(mapped);
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Không thể tải lịch sử vé");
      }
    };

    fetchOrders();
  }, []);

<<<<<<< HEAD
=======
  useEffect(() => {
    if (!token) return;
    loadPoints(1);
  }, [token]);

  const loadPoints = async (page: number = 1) => {
    try {
      const res = await fetch(
        `https://benestjs-production-shu.up.railway.app/history-score/user?page=${page}&take=${itemsPerPage}`,
        {
          method: 'GET',
          headers: {
            'accept': '*/*',
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();

      // Update pagination info from API response
      setCurrentPage(data.meta.page);
      setTotalPages(data.meta.totalPages);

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
          exchangePoints: entry.order?.promotion?.exchange,
        };
      });

      setPointHistory(mapped);
    } catch (err) {
      console.error('Failed to load points', err);
      toast.error('Failed to load points. Please try again.');
    }
  };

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
        <Sidebar
          links={sidebarLinks}
          isSidebarOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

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

<<<<<<< HEAD
          <div className="flex justify-center mb-6 md:mb-8 ">
            <div className="w-full max-w-md flex rounded-full overflow-hidden shadow-md">
              <div className="w-1/2">
                <Button
                  onClick={() => setActiveTab("upcoming")}
                  size="order"
                  highlighted={activeTab === "upcoming"}
                >
                  Upcoming
                </Button>
              </div>
              <div className="w-1/2">
                <Button
                  onClick={() => setActiveTab("expired")}
                  size="order"
                  highlighted={activeTab === "expired"}
                >
                  Expired
                </Button>
=======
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
                    className={styles.navLink}
                  >
                    Booking History
                  </Link>
                  <Link 
                    href="/userprofile/scorehistory"
                    className={`${styles.navLink} ${styles.navLinkActive}`}
                  >
                    Score History
                  </Link>
                </nav>
>>>>>>> 4bfca8f598083e92edca3319fb8bda9e11f04be6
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
              {/* ticket history section */}

              {/* Ticket History Section - Mobile Focused with Tabs */}
              {/* <div className="rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border mt-2 "> */}
              {/* Tabs for Upcoming & Expired */}

              {/* Ticket List */}
              {hadTicket === 0 ? (
                <div className="text-center text-muted-foreground text-white">
                  You have not purchased any tickets yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTickets.map((ticket) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      onClick={() => handleClick(ticket.id.toString())}
                    />
                  ))}
                </div>
              )}
              {/* </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
