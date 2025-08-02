"use client";

import Image from 'next/image';
import { Film, Sparkles, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PointCard, PointHistory } from "@/components/features/tickets/TicketCard";
import Button from "@/components/common/Button";
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { userProfileStyles as styles } from '../../../components/features/users/UserProfile/UserProfile.styles';
import { splitDateTime } from '../bookinghistory/page';

export default function ScoreHistoryPage() {
  const [pointHistory, setPointHistory] = useState<PointHistory[]>([]);
  const [userScore, setTotalScore] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [token, setToken] = useState<string | null>(null);
  const itemsPerPage = 6; 

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const t = Cookies.get('accessToken');
    if (!t) {
      toast.error('Please login to view information');
      return;
    }

    setToken(t);
  }, []);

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

  return (
    <div className="min-h-screen relative overflow-hidden center bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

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
          <h4 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            User Score: {userScore}
          </h4>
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
                    className={`${styles.navLink}`}
                  >
                    Booking History
                  </Link>
                  <Link 
                    href="/userprofile/scorehistory"
                    className={`${styles.navLink} bg-white/10`}
                  >
                    Score History
                  </Link>
                </nav>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pointHistory.length === 0 ? (
                <div className="col-span-full text-center text-muted-foreground text-white">
                  You have no score history.
                </div>
              ) : (
                pointHistory.map((entry) => (
                  <PointCard key={entry.id} score={entry} />
                ))
              )}
            </div>

            {/* Pagination Control */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                {/* Previous Page Button */}
                <button
                  onClick={() => loadPoints(currentPage - 1)}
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
                          onClick={() => loadPoints(page as number)}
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
                  onClick={() => loadPoints(currentPage + 1)}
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