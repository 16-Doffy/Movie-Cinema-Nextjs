"use client";

import Image from 'next/image';
import { Sparkles, TrendingUp, Calendar, Gift, Star, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PointCard, PointHistory } from "@/components/features/tickets/TicketCard";
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { splitDateTime } from '../bookinghistory/page';

export default function ScoreHistoryPage() {
  const [pointHistory, setPointHistory] = useState<PointHistory[]>([]);
  const [userScore, setTotalScore] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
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
      setIsLoading(true);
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
    } finally {
      setIsLoading(false);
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

  const getScoreIcon = (scoreChange: string) => {
    const score = parseInt(scoreChange);
    if (score > 0) return <TrendingUp className="w-5 h-5 text-green-400" />;
    if (score < 0) return <TrendingUp className="w-5 h-5 text-red-400 rotate-180" />;
    return <Star className="w-5 h-5 text-red-400" />;
  };

  const getScoreColor = (scoreChange: string) => {
    const score = parseInt(scoreChange);
    if (score > 0) return 'text-green-400';
    if (score < 0) return 'text-red-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-black">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[length:20px_20px]"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent"></div>

      <div className="relative container mx-auto px-4 py-4 sm:py-8">
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-full mb-4 sm:mb-6 shadow-2xl">
            <Award className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-4 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Score History
          </h1>
          
          <div className="flex items-center justify-center space-x-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-sm rounded-full px-3 py-2 sm:px-6 sm:py-3 border border-red-500/30">
              <Sparkles className="w-4 h-4 sm:w-6 sm:h-6 text-red-400" />
              <span className="text-white font-bold text-lg sm:text-xl">{userScore || 0}</span>
              <span className="text-white/60 text-xs sm:text-sm">Total Points</span>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 sm:py-20">
              <div className="relative">
                <div className="w-8 h-8 sm:w-12 sm:h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 w-8 h-8 sm:w-12 sm:h-12 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin animation-delay-150"></div>
              </div>
              <span className="ml-3 sm:ml-4 text-white text-sm sm:text-lg">Loading score history...</span>
            </div>
          ) : pointHistory.length === 0 ? (
            <div className="text-center py-12 sm:py-20">
              <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-red-500/20 to-red-800/20 rounded-full flex items-center justify-center">
                <Award className="w-8 h-8 sm:w-12 sm:h-12 text-red-400" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">No Score History</h3>
              <p className="text-white/60 text-sm sm:text-base">You haven't earned any points yet. Start booking to earn rewards!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {pointHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="group cursor-pointer"
                >
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-red-500/20 hover:border-red-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 hover:-translate-y-1">
                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                      <div className="flex items-center space-x-2">
                        {getScoreIcon(entry.scoreChange)}
                        <span className={`text-lg sm:text-2xl font-bold ${getScoreColor(entry.scoreChange)}`}>
                          {parseInt(entry.scoreChange) > 0 ? '+' : ''}{entry.scoreChange}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-xs sm:text-sm text-white/60">Points</div>
                      </div>
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-white mb-1">{entry.promotion || 'Standard Booking'}</h3>
                        <p className="text-white/60 text-xs sm:text-sm">Order #{entry.id}</p>
                      </div>

                      <div className="space-y-1 sm:space-y-2">
                        <div className="flex items-center space-x-2 text-xs sm:text-sm">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-red-400" />
                          <span className="text-white/80">{entry.OrderTime}</span>
                        </div>
                        {entry.exchangePoints && (
                          <div className="flex items-center space-x-2 text-xs sm:text-sm">
                            <Gift className="w-3 h-3 sm:w-4 sm:h-4 text-red-500" />
                            <span className="text-white/80">Exchange: {entry.exchangePoints} points</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/60">Score transaction</span>
                        <div className="w-2 h-2 bg-red-500 rounded-full group-hover:scale-150 transition-transform"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8 sm:mt-12">
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-2 border border-red-500/30">
              <div className="flex items-center space-x-1 sm:space-x-2">
                <button
                  onClick={() => loadPoints(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-2 py-1 sm:px-4 sm:py-2 rounded-xl transition-all duration-300 text-xs sm:text-sm ${
                    currentPage === 1
                      ? 'text-white/40 cursor-not-allowed'
                      : 'text-white hover:bg-black/20'
                  }`}
                >
                  Prev
                </button>

                <div className="flex space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => loadPoints(page)}
                      className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl transition-all duration-300 text-xs sm:text-sm ${
                        currentPage === page
                          ? 'bg-gradient-to-r from-red-600 to-red-800 text-white'
                          : 'text-white/70 hover:text-white hover:bg-black/20'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => loadPoints(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-2 py-1 sm:px-4 sm:py-2 rounded-xl transition-all duration-300 text-xs sm:text-sm ${
                    currentPage === totalPages
                      ? 'text-white/40 cursor-not-allowed'
                      : 'text-white hover:bg-black/20'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <div className="fixed bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-1 sm:p-2 border border-red-500/30">
            <div className="flex space-x-1 sm:space-x-2">
              <Link
                href="/userprofile"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white/70 hover:text-white hover:bg-black/20 transition-all duration-300 text-xs sm:text-sm"
              >
                Profile
              </Link>
              <Link
                href="/userprofile/bookinghistory"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white/70 hover:text-white hover:bg-black/20 transition-all duration-300 text-xs sm:text-sm"
              >
                History
              </Link>
              <Link
                href="/userprofile/scorehistory"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white text-xs sm:text-sm"
              >
                Scores
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}