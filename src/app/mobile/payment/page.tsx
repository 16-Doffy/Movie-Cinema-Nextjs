"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Calendar, Clock, CreditCard, Ticket, Tag, ShoppingBag, Check, X, Star, Gift, DollarSign, CreditCard as VisaIcon } from "lucide-react";
import { promotionsApi } from "@/api/modules/promotions";
import { paymentMethodsApi } from "@/api/modules/payment-methods";
import { ordersApi } from "@/api/modules/orders";
import { productsApi } from "@/api/modules/products";
import { seatsApi } from "@/api/modules/seats";
import { movieServerApi } from "@/api/modules/movies-server";

// Add TypeScript declaration for window.isNavigatingToPaymentGateway
declare global {
  interface Window {
    isNavigatingToPaymentGateway?: boolean;
  }
}

export default function MobilePaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scheduleId = searchParams.get("scheduleId");

  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [selectedCombos, setSelectedCombos] = useState<Record<number, number>>({});
  const [combos, setCombos] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<any | null>(null);
  const [showPromotions, setShowPromotions] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState<number>(0);

  useEffect(() => {
    // Prevent accidental navigation
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (processingPayment && !window.isNavigatingToPaymentGateway) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handlePopState = (e: PopStateEvent) => {
      if (processingPayment && !window.isNavigatingToPaymentGateway) {
        e.preventDefault();
        window.history.pushState(null, '', window.location.pathname);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [processingPayment]);

  useEffect(() => {
    // Load data from localStorage
    const storedSchedule = localStorage.getItem("selectedSchedule");
    const storedSeats = localStorage.getItem("selectedSeats");
    const storedCombos = localStorage.getItem("selectedCombos");
    
    if (storedSchedule) {
      const parsedSchedule = JSON.parse(storedSchedule);
      console.log("🔍 Loaded schedule:", parsedSchedule);
      console.log("🔍 Schedule movie_id:", parsedSchedule.movie_id);
      console.log("🔍 Schedule movie object:", parsedSchedule.movie);
      
      // Fetch complete movie data if needed
      if (parsedSchedule.movie_id && (!parsedSchedule.movie || !parsedSchedule.movie.thumbnail)) {
        console.log("🎬 Fetching complete movie data for ID:", parsedSchedule.movie_id);
        movieServerApi.getAllMovies()
          .then(allMovies => {
            const movieData = allMovies.find(movie => movie.id === parsedSchedule.movie_id);
            console.log("🎬 Found movie data:", movieData);
            if (movieData) {
              parsedSchedule.movie = movieData;
              console.log("🎬 Updated schedule with movie data:", parsedSchedule);
            }
            setSchedule(parsedSchedule);
          })
          .catch(error => {
            console.error("❌ Error fetching movie data:", error);
            setSchedule(parsedSchedule);
          });
      } else {
        setSchedule(parsedSchedule);
      }
    }
    
    if (storedSeats) {
      setSelectedSeats(JSON.parse(storedSeats));
    }
    
    if (storedCombos) {
      const parsedCombos = JSON.parse(storedCombos);
      console.log("🍿 Loaded selected combos from localStorage:", parsedCombos);
      setSelectedCombos(parsedCombos);
    }
    
    // Fetch payment methods, promotions, and combos
    const fetchData = async () => {
      try {
        setLoading(true);
        const [paymentMethodsData, promotionsData, allProductsData] = await Promise.all([
          paymentMethodsApi.getAll(),
          promotionsApi.getAllForUsers(),
          productsApi.getAllUser()
        ]);
        
        setPaymentMethods(paymentMethodsData);
        
        // Get all products, not just combos
        console.log("🍿 All products from API:", allProductsData);
        console.log("🍿 Selected combos from localStorage:", selectedCombos);
        
        // Make sure we have all products that match the selected combo IDs
        const selectedComboIds = Object.keys(selectedCombos).map(id => parseInt(id));
        console.log("🍿 Selected combo IDs:", selectedComboIds);
        
        setCombos(allProductsData);
        
        // Filter active promotions
        const now = new Date();
        const activePromotions = promotionsData.filter((promo: any) => {
          const startDate = promo.start_time ? new Date(promo.start_time) : null;
          const endDate = promo.end_time ? new Date(promo.end_time) : null;
          
          return promo.is_active && 
                 (!startDate || startDate <= now) && 
                 (!endDate || endDate >= now);
        });
        
        setPromotions(activePromotions);
        
        // Mock user points (in real app, get from user profile)
        setUserPoints(1500);
        
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load payment options. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const calculateSeatsSubtotal = () => {
    return selectedSeats.reduce((total, seat) => total + (seat.price || 0), 0);
  };

  const calculateCombosSubtotal = () => {
    console.log("🍿 Calculating combos subtotal");
    console.log("🍿 Selected combos:", selectedCombos);
    console.log("🍿 Available combos:", combos);
    
    let total = 0;
    
    Object.entries(selectedCombos).forEach(([comboId, quantity]) => {
      const combo = combos.find(c => c.id === parseInt(comboId));
      console.log(`🍿 Processing combo ${comboId}:`, { combo, quantity });
      
      if (combo) {
        const comboPrice = parseFloat(combo.price) * quantity;
        console.log(`🍿 Combo ${comboId} price: ${combo.price} x ${quantity} = ${comboPrice}`);
        total += comboPrice;
      } else {
        console.log(`⚠️ Combo ${comboId} not found in available combos`);
      }
    });
    
    console.log(`🍿 Total combos price: ${total}`);
    return total;
  };

  const calculateSubtotal = () => {
    return calculateSeatsSubtotal() + calculateCombosSubtotal();
  };

  const calculateDiscount = () => {
    if (!selectedPromotion) return 0;
    
    const subtotal = calculateSubtotal();
    return Math.round(subtotal * (selectedPromotion.discount / 100));
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    
    return subtotal - discount;
  };

  const handleSelectPaymentMethod = (id: string) => {
    setSelectedPaymentMethod(id);
    setShowPaymentMethods(false);
  };

  const getPaymentMethodIcon = (methodName: string) => {
    const name = methodName.toLowerCase();
    if (name.includes('cash')) return <DollarSign className="h-4 w-4 text-green-500" />;
    if (name.includes('momo')) return <div className="w-4 h-4 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">M</div>;
    if (name.includes('paypal')) return <div className="w-4 h-4 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">P</div>;
    if (name.includes('visa')) return <VisaIcon className="h-4 w-4 text-blue-600" />;
    if (name.includes('vnpay')) return <div className="w-4 h-4 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">V</div>;
    if (name.includes('zalopay')) return <div className="w-4 h-4 bg-blue-400 rounded flex items-center justify-center text-white text-xs font-bold">Z</div>;
    return <CreditCard className="h-4 w-4 text-gray-400" />;
  };

  const handleSelectPromotion = (promotion: any) => {
    setSelectedPromotion(promotion);
    setShowPromotions(false);
  };

  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      setError("Please select a payment method");
      return;
    }

    try {
      setProcessingPayment(true);
      setError(null);

      console.log("💳 Starting payment process...");
      console.log("🎬 Schedule ID:", schedule.id);
      console.log("💺 Selected seats:", selectedSeats);

      // First, verify seats are still available
      try {
        const currentSeats = await seatsApi.getScheduleSeats(schedule.id);
        console.log("🔍 Current seats status:", currentSeats);
        
        // Check if our selected seats are still available or held by us
        const seatIds = selectedSeats.map(seat => seat.id);
        console.log("🎯 Selected seat IDs:", seatIds);
        console.log("🎯 Selected seats from localStorage:", selectedSeats);
        
        // Check seat ID format differences
        console.log("🔍 Sample currentSeats format:", currentSeats.slice(0, 3).map(s => ({ 
          id: s.id, 
          seat_id: s.seat?.id,
          seat_row: s.seat?.seat_row,
          seat_column: s.seat?.seat_column
        })));
        
        // Check if we need to match by seat.seat.id instead of seat.id
        const foundSeatsBySeatId = currentSeats.filter((seat: any) => 
          seatIds.includes(seat.seat?.id)
        );
        console.log("🔍 Found seats by seat.seat.id:", foundSeatsBySeatId.length);
        console.log("🔍 Found seat IDs by seat.seat.id:", foundSeatsBySeatId.map(s => s.seat?.id));
        
        const availableSeats = currentSeats.filter((seat: any) => 
          seatIds.includes(seat.seat?.id) && 
          (seat.status === 1 || seat.status === 2) // 1: available, 2: reserved/held
        );
        
        console.log("🔍 Current seats status for selected seats:");
        console.log("🔍 Total current seats:", currentSeats.length);
        console.log("🔍 Sample current seats:", currentSeats.slice(0, 3).map(s => ({ id: s.id, status: s.status })));
        
        currentSeats.forEach((seat: any) => {
          if (seatIds.includes(seat.seat?.id)) {
            console.log(`  Seat ${seat.seat?.id}: status = ${seat.status}`);
          }
        });
        
        // Check if selected seats exist in currentSeats
        const foundSeats = currentSeats.filter((seat: any) => seatIds.includes(seat.seat?.id));
        console.log("🔍 Found seats in currentSeats:", foundSeats.length);
        console.log("🔍 Found seat IDs:", foundSeats.map(s => s.seat?.id));
        
        if (availableSeats.length !== selectedSeats.length) {
          console.log("⚠️ Some seats are no longer available");
          console.log("🔍 Available seats:", availableSeats.length, "Selected seats:", selectedSeats.length);
          
          // Check if seats are occupied
          const occupiedSeats = currentSeats.filter((seat: any) => 
            seatIds.includes(seat.seat?.id) && seat.status === 3
          );
          
          if (occupiedSeats.length > 0) {
            console.log("❌ Some seats are occupied:", occupiedSeats.map(s => s.id));
            setError("Some seats have been booked by others. Please select different seats.");
          } else {
            console.log("⚠️ Seats may have been released or timed out");
            setError("Seats may have been released. Please refresh and try again.");
          }
          
          setProcessingPayment(false);
          
          // Auto redirect to seats page after 3 seconds
          setTimeout(() => {
            router.push(`/mobile/seats/${schedule.id}`);
          }, 3000);
          
          return;
        }
        
        console.log("✅ All seats are still available or held");
      } catch (seatError) {
        console.error("❌ Error checking seats:", seatError);
        setError("Unable to verify seat availability. Please try again.");
        setProcessingPayment(false);
        return;
      }

      const calculatedTotal = calculateTotal();
      console.log("💰 Price breakdown:");
      console.log("  - Seats subtotal:", calculateSeatsSubtotal());
      console.log("  - Combos subtotal:", calculateCombosSubtotal());
      console.log("  - Subtotal:", calculateSubtotal());
      console.log("  - Discount:", calculateDiscount());
      console.log("  - Total:", calculatedTotal);
      console.log("  - Selected promotion:", selectedPromotion);
      console.log("  - Promotion discount %:", selectedPromotion?.discount);
      
      // Send subtotal and let backend calculate discount
      const orderData = {
        payment_method_id: parseInt(selectedPaymentMethod),
        total_prices: Math.round(calculateTotal()).toString(), // Send total with discount applied
        promotion_id: selectedPromotion?.id || 1, // Use 1 as default when no promotion selected
        schedule_id: schedule.id,
        seats: selectedSeats.map(seat => ({
          id: seat.id,
          audience_type: seat.audience_type || "adult"
        })),
        products: Object.entries(selectedCombos).map(([comboId, quantity]) => ({
          product_id: parseInt(comboId),
          quantity: quantity
        }))
      };

      console.log("📦 Order data:", orderData);
      console.log("🔍 Sending to backend:");
      console.log("  - Subtotal (no discount):", calculateSubtotal());
      console.log("  - Total (with discount):", calculatedTotal);
      console.log("  - Promotion ID:", selectedPromotion?.id || 1);
      console.log("  - Payment method ID:", parseInt(selectedPaymentMethod));

      // Create order
      const response = await ordersApi.createOrder(orderData);
      console.log("✅ Order created successfully:", response);
      
      // Clear localStorage
      localStorage.removeItem("selectedSeats");
      localStorage.removeItem("selectedSchedule");
      localStorage.removeItem("selectedCombos");
      
      // Handle payment URL redirection for online payments (like desktop)
      if (response.payUrl && selectedPaymentMethod !== "1") {
        console.log("🔄 Redirecting to payment URL:", response.payUrl);
        
        // Set flag to allow navigation to payment gateway
        window.isNavigatingToPaymentGateway = true;
        
        window.location.href = response.payUrl;
        return; // Don't redirect to result page for online payments
      } else {
        if (selectedPaymentMethod !== "1" && !response.payUrl) {
          setError("Payment URL not provided by the server. Please try again or contact support.");
          setProcessingPayment(false);
          return;
        }
        
        // For cash payments, redirect to result page
        const resultUrl = `/booking/result?status=success&total=${calculateTotal()}&paymentMethod=${selectedPaymentMethod}`;
        console.log("🔄 Redirecting to result for cash payment:", resultUrl);
        
        // Set flag to allow navigation to result page
        window.isNavigatingToPaymentGateway = true;
        
        router.push(resultUrl);
      }
    } catch (error: any) {
      console.error("❌ Payment error:", error);
      const errorMessage = error.message || "Payment failed. Please try again.";
      
      // Redirect to result page with error
      const encodedError = encodeURIComponent(errorMessage);
      const errorUrl = `/booking/result?status=failure&message=${encodedError}`;
      console.log("🔄 Redirecting to error result:", errorUrl);
      router.push(errorUrl);
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Loading payment options...</p>
        </div>
      </div>
    );
  }

  if (!schedule || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <X className="h-16 w-16 mx-auto" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Invalid Booking</h2>
          <p className="text-gray-400 mb-6">No seats selected or session expired</p>
          <button 
            onClick={() => router.push('/mobile/movies')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header with Back Button */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-white hover:text-red-400 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm font-medium">Back</span>
        </button>
        
        <h1 className="text-white font-bold text-lg">Payment</h1>
        
        <div className="w-20"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="pt-16 pb-24">
        {/* Booking Summary */}
        <div className="px-4 py-3 bg-black/50 border-b border-red-900/30">
          <h2 className="font-bold text-lg mb-3 flex items-center">
            <Ticket className="h-5 w-5 mr-2 text-red-500" />
            Booking Summary
          </h2>
          
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50 space-y-4">
            {/* Movie Details */}
            <div className="space-y-2">
              <h4 className="font-semibold text-white text-lg">{schedule?.movie?.name || "Movie Name"}</h4>
              
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(schedule?.start_movie_time)} • {formatTime(schedule?.start_movie_time)}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <span>Room: {schedule?.cinemaRoom?.name || "Room"}</span>
              </div>
            </div>
            
            {/* Selected Seats */}
            <div className="border-t border-gray-700 pt-3">
              <h5 className="font-semibold text-white mb-2 flex items-center">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Selected Seats ({selectedSeats.length})
              </h5>
              <div className="flex flex-wrap gap-2">
                {(() => {
                  console.log("🔍 Payment page - Selected seats data:", selectedSeats);
                  return null;
                })()}
                {selectedSeats.map((seat) => {
                  console.log("🔍 Payment page - Individual seat data:", seat);
                  const seatNumber = seat.seat_row && seat.seat_column 
                    ? `${seat.seat_row}${seat.seat_column}`
                    : seat.row && seat.column 
                    ? `${seat.row}${seat.column}`
                    : seat.seat_id 
                    ? `Seat ${seat.seat_id}`
                    : `Seat ${seat.id}`;
                  
                  return (
                    <div 
                      key={seat.id} 
                      className="px-3 py-1 bg-red-900/30 border border-red-800/30 rounded text-sm"
                    >
                      {seatNumber}
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Selected Products */}
            {(() => {
              console.log("🍿 RENDER - selectedCombos:", selectedCombos);
              console.log("🍿 RENDER - combos from API:", combos);
              console.log("🍿 RENDER - Object.keys(selectedCombos):", Object.keys(selectedCombos));
              
              // Check if we have any selected combos
              const hasSelectedCombos = Object.keys(selectedCombos).length > 0;
              console.log("🍿 RENDER - hasSelectedCombos:", hasSelectedCombos);
              
              return null;
            })()}
            {Object.keys(selectedCombos).length > 0 && (
              <div className="border-t border-gray-700 pt-3">
                <h5 className="font-semibold text-white mb-2">Selected Products</h5>
                <div className="space-y-2">
                  {Object.entries(selectedCombos).map(([comboId, quantity]) => {
                    console.log("🍿 RENDER - Processing combo:", { comboId, quantity });
                    const combo = combos.find(c => c.id === parseInt(comboId));
                    console.log("🍿 RENDER - Found combo:", combo);
                    
                    // Show combo even if not found in API (might be deleted/changed)
                    if (quantity === 0) return null;
                    
                    if (!combo) {
                      // Fallback for missing combo data
                      return (
                        <div key={comboId} className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Product #{comboId}</span>
                          <span className="text-gray-400">
                            {quantity} x (not available)
                          </span>
                        </div>
                      );
                    }
                    
                    return (
                      <div key={comboId} className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">{combo.name}</span>
                        <span className="text-white font-medium">
                          {quantity} x {parseFloat(combo.price).toLocaleString()} ₫
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* User Points */}
        <div className="px-4 py-3 bg-black/30 border-b border-red-900/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-400" />
              <span className="text-sm text-gray-300">Your Points:</span>
              <span className="text-yellow-400 font-bold">{userPoints.toLocaleString()}</span>
            </div>
            <button 
              onClick={() => setShowPromotions(true)}
              className="flex items-center gap-2 px-3 py-1 bg-red-600/20 border border-red-500/30 rounded-lg text-xs hover:bg-red-600/30 transition-colors"
            >
              <Gift className="h-3 w-3" />
              Apply Promotion
            </button>
          </div>
        </div>

        {/* Promotions Modal */}
        {showPromotions && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Available Promotions</h3>
                <button 
                  onClick={() => setShowPromotions(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              {promotions.length > 0 ? (
                <div className="space-y-3">
                  {promotions.map((promo) => (
                    <button
                      key={promo.id}
                      onClick={() => handleSelectPromotion(promo)}
                      className={`w-full p-4 rounded-lg border transition-all ${
                        selectedPromotion?.id === promo.id
                          ? "border-red-500 bg-red-900/20"
                          : "border-gray-600 bg-gray-700/30 hover:border-red-500/50"
                      }`}
                    >
                      <div className="text-left">
                        <h4 className="font-semibold text-white mb-1">{promo.title}</h4>
                        <p className="text-sm text-gray-300 mb-2">{promo.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-red-400 font-bold">{promo.discount}% off</span>
                          {promo.required_points && (
                            <span className="text-xs text-gray-400">
                              {promo.required_points} points required
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-400 py-8">
                  No promotions available
                </div>
              )}
            </div>
          </div>
        )}

        {/* Selected Promotion */}
        <div className="px-4 py-4">
          <h2 className="font-bold mb-3 flex items-center">
            <Tag className="h-5 w-5 mr-2 text-red-500" />
            Applied Promotion
          </h2>
          
          <button
            onClick={() => setShowPromotions(true)}
            className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
              selectedPromotion
                ? "border-red-500 bg-red-900/20"
                : "border-red-900/30 bg-black/30"
            }`}
          >
            {selectedPromotion ? (
              <>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center mr-3">
                    <Gift className="h-4 w-4 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm">{selectedPromotion.title}</p>
                    <p className="text-xs text-red-400">{selectedPromotion.discount}% off</p>
                  </div>
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPromotion(null);
                  }}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </div>
              </>
            ) : (
              <span className="text-gray-400">Select a promotion</span>
            )}
            <div className="text-red-500">
              {promotions.length > 0 ? `${promotions.length} available` : "None available"}
            </div>
          </button>
        </div>

        {/* Payment Methods */}
        <div className="px-4 py-4">
          <h2 className="font-bold mb-3 flex items-center">
            <CreditCard className="h-5 w-5 mr-2 text-red-500" />
            Payment Method
          </h2>
          
          <button
            onClick={() => setShowPaymentMethods(true)}
            className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
              selectedPaymentMethod
                ? "border-red-500 bg-red-900/20"
                : "border-red-900/30 bg-black/30"
            }`}
          >
            {selectedPaymentMethod ? (
              <>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center mr-3">
                    {getPaymentMethodIcon(paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || "")}
                  </div>
                  <span>{paymentMethods.find(m => m.id === selectedPaymentMethod)?.name}</span>
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPaymentMethod(null);
                  }}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </div>
              </>
            ) : (
              <span className="text-gray-400">Select payment method</span>
            )}
            <div className="text-red-500">
              {paymentMethods.length > 0 ? `${paymentMethods.length} available` : "None available"}
            </div>
          </button>
        </div>

        {/* Payment Methods Modal */}
        {showPaymentMethods && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Select Payment Method</h3>
                <button 
                  onClick={() => setShowPaymentMethods(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              {paymentMethods.length > 0 ? (
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handleSelectPaymentMethod(method.id)}
                      className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all ${
                        selectedPaymentMethod === method.id
                          ? "border-red-500 bg-red-900/20"
                          : "border-gray-600 bg-gray-700/30 hover:border-red-500/50"
                      }`}
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-lg bg-gray-700 flex items-center justify-center mr-3">
                          {getPaymentMethodIcon(method.name)}
                        </div>
                        <div className="text-left">
                          <h4 className="font-semibold text-white">{method.name}</h4>
                          <p className="text-xs text-gray-400">Secure payment</p>
                        </div>
                      </div>
                      
                      {selectedPaymentMethod === method.id && (
                        <Check className="h-5 w-5 text-red-500" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-400 py-8">
                  No payment methods available
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent">
        {/* Price Summary */}
        <div className="mb-3 p-3 bg-black/30 rounded-lg border border-red-900/30">
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-400">Seats</span>
            <span className="text-sm">{calculateSeatsSubtotal().toLocaleString()} ₫</span>
          </div>
          
          {Object.keys(selectedCombos).length > 0 && (
            <div className="flex justify-between mb-1">
              <span className="text-sm text-gray-400">Combos</span>
              <span className="text-sm">{calculateCombosSubtotal().toLocaleString()} ₫</span>
            </div>
          )}
          
          {selectedPromotion && (
            <div className="flex justify-between mb-1">
              <span className="text-sm text-gray-400">Discount ({selectedPromotion.discount}%)</span>
              <span className="text-sm text-red-400">-{calculateDiscount().toLocaleString()} ₫</span>
            </div>
          )}
          
          <div className="flex justify-between font-bold mt-2 pt-2 border-t border-red-900/30">
            <span>Total</span>
            <span>{calculateTotal().toLocaleString()} ₫</span>
          </div>
        </div>
        
        {error && (
          <div className="mb-3 p-2 bg-red-900/20 border border-red-800 rounded-lg text-center text-sm text-red-400">
            {error}
            {error.includes("seats") && (
              <div className="mt-2 space-y-2">
                <button
                  onClick={() => {
                    setError(null);
                    router.push(`/mobile/seats/${schedule.id}`);
                  }}
                  className="px-3 py-1 bg-red-600 text-white rounded text-xs"
                >
                  Refresh Seats Now
                </button>
                <p className="text-xs text-gray-400">Auto redirecting in 3 seconds...</p>
              </div>
            )}
          </div>
        )}
        
        <button
          onClick={handlePayment}
          disabled={!selectedPaymentMethod || processingPayment}
          className={`w-full py-4 rounded-xl text-white font-semibold transition-all duration-300 flex items-center justify-center ${
            selectedPaymentMethod && !processingPayment
              ? 'bg-gradient-to-r from-red-600 to-red-800 shadow-lg shadow-red-500/30'
              : 'bg-gray-700/50 text-gray-400'
          }`}
        >
          {processingPayment ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-white mr-2"></div>
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="h-5 w-5 mr-2" />
              Pay {calculateTotal().toLocaleString()} ₫
            </>
          )}
        </button>
      </div>
    </div>
  );
} 