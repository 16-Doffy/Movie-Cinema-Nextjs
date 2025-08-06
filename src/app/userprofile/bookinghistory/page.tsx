"use client";

import Image from 'next/image';
import { Film, Sparkles, Star, Clock, Calendar, DollarSign, Ticket, CreditCard } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OrderCard, OrderHistory } from "@/components/features/tickets/TicketCard";
import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import { toast } from 'react-hot-toast';
import { useAuth } from 'react-oidc-context';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import Link from 'next/link';
import RepaymentModal from '@/components/features/booking/RepaymentModal';
import RepaymentNotAllowedModal from '@/components/features/booking/RepaymentNotAllowedModal';
import { splitDateTime } from '@/utils/dateUtils';

export default function BookingHistoryPage() {
  const router = useRouter();
  const [ticketHistory, setTicketHistory] = useState<OrderHistory[]>([]);
  const [userScore, setTotalScore] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [historyTab, setHistoryTab] = useState<'pending' | 'success' | 'failed'>('success');
  const itemsPerPage = 6;
  const [repaymentModal, setRepaymentModal] = useState<{ isOpen: boolean; order: any }>({
    isOpen: false,
    order: null
  });
  const [notAllowedModal, setNotAllowedModal] = useState<{ isOpen: boolean; orderStatus: string }>({
    isOpen: false,
    orderStatus: ''
  });

  const handleClick = (id: string) => {
    router.push(`/tickets/${id}`);
  };

  const handleRepayment = (order: any) => {
    console.log('=== REPAYMENT ORDER DEBUG ===');
    console.log('Order being passed to modal:', order);
    console.log('Order schedule_id:', order.schedule_id);
    console.log('Order schedule:', order.schedule);
    
    if (order.status.toLowerCase() === 'pending') {
      setRepaymentModal({ isOpen: true, order });
    } else {
      setNotAllowedModal({ isOpen: true, orderStatus: order.status });
    }
  };

  const closeRepaymentModal = () => {
    setRepaymentModal({ isOpen: false, order: null });
  };

  const closeNotAllowedModal = () => {
    setNotAllowedModal({ isOpen: false, orderStatus: '' });
  };

  const handleRepaymentSuccess = () => {
    // Refresh the current tab data
    fetchTickets(historyTab, currentPage);
    closeRepaymentModal();
    toast.success('Thanh toán thành công!');
  };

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
      
      setCurrentPage(data.meta.page);
      setTotalPages(data.meta.totalPages);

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

      const mapped = data.data.map((order: any) => {
        const pointInfo = pointMap.get(order.id) as { scoreChange?: number; exchangePoints?: number } | undefined;
        return {
          id: order.id,
          date: splitDateTime(order.schedule?.start_time).date,
          startTime: splitDateTime(order.schedule?.start_time).time,
          endTime: splitDateTime(order.schedule?.end_time).time,
          rawDate: order.schedule?.start_time,
          price: parseFloat(order.total_prices),
          promotion: order.promotion?.title ?? '',
          movieName: order.movie?.name ?? 'Unknown',
          status: order.status,
          score: pointInfo?.scoreChange?.toString() ?? '0',
          exchangePoints: pointInfo?.exchangePoints ?? 0,
          // Add schedule information for repayment
          schedule_id: order.schedule?.id,
          schedule: order.schedule,
          total_prices: order.total_prices,
          promotion_id: order.promotion?.id,
          customer_id: order.customer_id,
          seats: order.seats || [],
          products: order.products || [],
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
    fetchTickets(historyTab, 1);
  }, [token, historyTab]);

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'success':
        return <Ticket className="w-4 h-4" />;
      case 'failed':
        return <Star className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-500/30 text-yellow-200 border-yellow-400/60 shadow-yellow-500/20';
      case 'success':
        return 'bg-green-500/30 text-green-200 border-green-400/60 shadow-green-500/20';
      case 'failed':
        return 'bg-red-500/30 text-red-200 border-red-400/60 shadow-red-500/20';
      default:
        return 'bg-gray-500/30 text-gray-200 border-gray-400/60 shadow-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-black">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[length:20px_20px]"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent"></div>

      <div className="relative container mx-auto px-3 py-4 sm:px-4 sm:py-8">
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-full mb-4 sm:mb-6 shadow-2xl">
            <Image
              src="/Logo.png"
              alt="TixCiné"
              width={32}
              height={32}
              className="object-contain sm:w-12 sm:h-12"
            />
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-4 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Booking History
          </h1>
          
          <div className="flex items-center justify-center space-x-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-sm rounded-full px-3 py-2 sm:px-4 sm:py-2 border border-red-500/30">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
              <span className="text-white font-semibold text-sm sm:text-base">Score: {userScore || 0}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-1 border border-red-500/30 w-full max-w-md">
            <div className="flex space-x-1">
              {[
                { key: 'success', label: 'Success', icon: Ticket },
                { key: 'pending', label: 'Pending', icon: Clock },
                { key: 'failed', label: 'Failed', icon: Star }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setHistoryTab(key as any)}
                  className={`flex items-center space-x-1 sm:space-x-2 px-2 py-2 sm:px-6 sm:py-3 rounded-xl transition-all duration-300 flex-1 text-xs sm:text-sm ${
                    historyTab === key
                      ? 'bg-gradient-to-r from-red-600 to-red-800 text-white shadow-lg'
                      : 'text-white/70 hover:text-white hover:bg-black/20'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="font-medium hidden sm:inline">{label}</span>
                  <span className="font-medium sm:hidden">{label.charAt(0)}</span>
                </button>
              ))}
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
              <span className="ml-3 sm:ml-4 text-white text-sm sm:text-lg">Loading tickets...</span>
            </div>
          ) : ticketHistory.length === 0 ? (
            <div className="text-center py-12 sm:py-20">
              <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-red-500/20 to-red-800/20 rounded-full flex items-center justify-center">
                <Film className="w-8 h-8 sm:w-12 sm:h-12 text-red-400" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">No {historyTab} tickets</h3>
              <p className="text-white/60 text-sm sm:text-base">You don't have any {historyTab} bookings yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {ticketHistory.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => handleClick(ticket.id.toString())}
                  className="group cursor-pointer"
                >
                                     <div className="bg-gradient-to-br from-slate-900/90 via-gray-900/90 to-black/90 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/30 hover:border-red-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 hover:-translate-y-1 active:scale-98">
                     {/* Header with Status and Price */}
                     <div className="flex items-center justify-between mb-3">
                       <div className="flex items-center space-x-2">
                         <div className="p-1.5 rounded-lg bg-gradient-to-br from-red-500/20 to-red-600/20 backdrop-blur-sm border border-red-400/30">
                           {getStatusIcon(ticket.status)}
                         </div>
                         <span className={`px-2 py-1 rounded-lg text-xs font-bold ${getStatusColor(ticket.status)} uppercase tracking-wide shadow-lg`}>
                           {ticket.status}
                         </span>
                       </div>
                       <div className="text-right">
                         <div className="text-base font-bold text-red-400 drop-shadow-[0_0_8px_#ef4444]">
                           {parseFloat(ticket.price.toString()).toLocaleString('vi-VN')} VND
                         </div>
                       </div>
                     </div>

                     {/* Movie Information */}
                     <div className="mb-3">
                       <h3 className="text-base font-bold text-white mb-1 line-clamp-1">
                         {ticket.movieName}
                       </h3>
                       {ticket.promotion && (
                         <div className="inline-flex items-center px-2 py-0.5 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/30 rounded text-xs backdrop-blur-sm">
                           <Sparkles className="w-3 h-3 text-yellow-400 mr-1" />
                           <span className="text-yellow-300 font-medium">{ticket.promotion}</span>
                         </div>
                       )}
                     </div>

                     {/* Compact Details */}
                     <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                       <div className="flex items-center space-x-2">
                         <Calendar className="w-3 h-3 text-red-400" />
                         <span className="text-white font-medium">{ticket.date}</span>
                       </div>
                       <div className="flex items-center space-x-2">
                         <Clock className="w-3 h-3 text-blue-400" />
                         <span className="text-white font-medium">{ticket.startTime}</span>
                       </div>
                       <div className="flex items-center space-x-2">
                         <DollarSign className={`w-3 h-3 ${ticket.score > 0 ? 'text-green-400' : ticket.score < 0 ? 'text-red-400' : 'text-gray-400'}`} />
                         <span className={`font-medium ${ticket.score > 0 ? 'text-green-400' : ticket.score < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                           {ticket.score > 0 ? `+${ticket.score}` : `${ticket.score}`} pts
                         </span>
                       </div>
                       <div className="flex items-center justify-end space-x-2">
                         {ticket.status.toLowerCase() === 'pending' && (
                                                         <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRepayment(ticket);
                                }}
                                className="flex items-center space-x-1 px-2 py-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-xs font-bold rounded transition-all duration-300 shadow-lg hover:shadow-red-500/40 transform hover:scale-105"
                              >
                             <CreditCard className="w-3 h-3" />
                             <span>Repay</span>
                           </button>
                         )}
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
                  onClick={() => fetchTickets(historyTab, currentPage - 1)}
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
                      onClick={() => fetchTickets(historyTab, page)}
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
                  onClick={() => fetchTickets(historyTab, currentPage + 1)}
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
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white text-xs sm:text-sm"
              >
                History
              </Link>
              <Link
                href="/userprofile/scorehistory"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-white/70 hover:text-white hover:bg-black/20 transition-all duration-300 text-xs sm:text-sm"
              >
                Scores
              </Link>
            </div>
          </div>
        </div>
       </div>

       {/* Repayment Modal */}
       <RepaymentModal
         isOpen={repaymentModal.isOpen}
         onClose={closeRepaymentModal}
         order={repaymentModal.order}
         onSuccess={handleRepaymentSuccess}
       />

       {/* Repayment Not Allowed Modal */}
       <RepaymentNotAllowedModal
         isOpen={notAllowedModal.isOpen}
         onClose={closeNotAllowedModal}
         orderStatus={notAllowedModal.orderStatus}
       />
     </div>
   );
 }
