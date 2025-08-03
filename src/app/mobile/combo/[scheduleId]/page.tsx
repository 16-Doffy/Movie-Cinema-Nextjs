"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Plus, Minus } from "lucide-react";
import { schedulesApi } from "@/api/modules/schedules";
import { productsApi } from "@/api/modules/products";

// Add TypeScript declaration for window.isNavigatingToPayment
declare global {
  interface Window {
    isNavigatingToPayment?: boolean;
  }
}

export default function MobileComboPage() {
  const params = useParams();
  const router = useRouter();
  const scheduleId = params.scheduleId as string;

  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [combos, setCombos] = useState<any[]>([]);
  const [selectedCombos, setSelectedCombos] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Prevent accidental navigation
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only prevent unload if user has selected combos and is not navigating to payment
      if (Object.keys(selectedCombos).length > 0 && !window.isNavigatingToPayment) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handlePopState = (e: PopStateEvent) => {
      // Only prevent popstate if user has selected combos and is not navigating to payment
      if (Object.keys(selectedCombos).length > 0 && !window.isNavigatingToPayment) {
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
  }, [selectedCombos]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log("🎬 Fetching schedule data for ID:", scheduleId);
        
        // Fetch schedule details
        const scheduleData = await schedulesApi.getById(Number(scheduleId));
        console.log("🎬 Schedule data:", scheduleData);
        setSchedule(scheduleData);
        
        // Load selected seats from localStorage
        const storedSeats = localStorage.getItem("selectedSeats");
        if (storedSeats) {
          setSelectedSeats(JSON.parse(storedSeats));
        }
        
        // Load selected combos from localStorage
        const storedCombos = localStorage.getItem("selectedCombos");
        if (storedCombos) {
          const parsedCombos = JSON.parse(storedCombos);
          console.log("🍿 Loaded selected combos from localStorage:", parsedCombos);
          setSelectedCombos(parsedCombos);
        }
        
        // Fetch all products (not just combos)
        try {
          const allProducts = await productsApi.getAllUser();
          console.log("🍿 All products data:", allProducts);
          
          // Filter all available products (not deleted)
          const availableProducts = allProducts.filter(product => 
            !product.is_deleted
          );
          console.log("🍿 Available products:", availableProducts);
          console.log("🍿 Available product IDs:", availableProducts.map(p => p.id));
          console.log("🍿 Product types:", availableProducts.map(p => ({ id: p.id, name: p.name, type: p.type })));
          setCombos(availableProducts);
        } catch (productError) {
          console.error("❌ Error fetching products:", productError);
          setCombos([]); // Set empty array instead of failing
        }
        
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [scheduleId]);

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

  const handleBack = () => {
    router.back();
  };

  const handleComboQuantityChange = (comboId: number, change: number) => {
    setSelectedCombos(prev => {
      const currentQuantity = prev[comboId] || 0;
      const newQuantity = Math.max(0, currentQuantity + change);
      
      if (newQuantity === 0) {
        const { [comboId]: removed, ...rest } = prev;
        return rest;
      }
      
      return {
        ...prev,
        [comboId]: newQuantity
      };
    });
  };

  const calculateSeatsTotal = () => {
    return selectedSeats.reduce((total, seat) => total + (seat.price || 0), 0);
  };

  const calculateCombosTotal = () => {
    return Object.entries(selectedCombos).reduce((total, [comboId, quantity]) => {
      const combo = combos.find(c => c.id === parseInt(comboId));
      return total + (parseFloat(combo?.price || "0")) * quantity;
    }, 0);
  };

  const calculateTotal = () => {
    return calculateSeatsTotal() + calculateCombosTotal();
  };

  const handleContinueToPayment = () => {
    console.log("💳 Continue to Payment clicked!");
    console.log("🎬 Schedule ID:", scheduleId);
    console.log("🍿 Selected combos:", selectedCombos);
    console.log("🍿 Selected combo IDs:", Object.keys(selectedCombos));
    
    try {
      // Save selected combos to localStorage
      localStorage.setItem("selectedCombos", JSON.stringify(selectedCombos));
      console.log("💾 Saved selectedCombos to localStorage:", selectedCombos);
      
      // Set flag to allow navigation
      window.isNavigatingToPayment = true;
      
      // Navigate to payment page
      const paymentUrl = `/mobile/payment?scheduleId=${scheduleId}`;
      console.log("🔄 Navigating to payment:", paymentUrl);
      
      // Force navigation with window.location
      window.location.href = paymentUrl;
    } catch (error) {
      console.error("❌ Navigation error:", error);
      alert("Navigation failed. Please try again.");
      window.isNavigatingToPayment = false;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Loading combo options...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <ShoppingBag className="h-16 w-16 mx-auto" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Error</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button 
            onClick={() => router.push('/mobile/movies')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Group products by category
  const productsByCategory = combos.reduce((acc: Record<string, any[]>, product: any) => {
    const category = product.category || "Other";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {});

  // Get actual categories from the data
  const actualCategories = Object.keys(productsByCategory);
  console.log("📂 Available categories:", actualCategories);
  console.log("📂 Products by category:", productsByCategory);

  // Use actual categories instead of predefined order
  const categoryOrder = actualCategories.length > 0 ? actualCategories : ["Other"];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-white hover:text-red-400"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        
        <h1 className="text-white font-bold text-lg">Food & Drinks</h1>
        
        <div className="w-5"></div>
      </div>

      {/* Main Content */}
      <div className="pt-16 pb-32">
        {/* Booking Summary */}
        <div className="px-4 py-3 bg-black/50 border-b border-red-900/30">
          <h2 className="font-bold text-lg mb-2 flex items-center">
            <ShoppingBag className="h-5 w-5 mr-2 text-red-500" />
            Booking Summary
          </h2>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{schedule.movie?.name}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                  <span>{formatDate(schedule.start_movie_time)}</span>
                  <span>•</span>
                  <span>{formatTime(schedule.start_movie_time)}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Room</p>
                <p className="text-sm">{schedule.cinemaRoom?.name}</p>
              </div>
            </div>
            
            <div>
              <p className="text-xs text-gray-400 mb-1">Selected Seats</p>
              <div className="flex flex-wrap gap-2">
                {(() => {
                  console.log("🔍 Selected seats data:", selectedSeats);
                  return null;
                })()}
                {selectedSeats.map((seat) => {
                  console.log("🔍 Individual seat data:", seat);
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
                      className="px-2 py-1 bg-red-600/20 border border-red-500/30 rounded text-xs"
                    >
                      {seatNumber}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="px-4 py-6">
          <h3 className="text-lg font-bold mb-4">Available Products</h3>
          
          {(() => {
            console.log("🎯 Rendering", combos.length, "products in", categoryOrder.length, "categories");
            return null;
          })()}
          
          {combos.length > 0 ? (
            <div className="space-y-6">
              {categoryOrder.map(category => {
                const categoryProducts = productsByCategory[category];
                console.log("📦 Category", category, "has", categoryProducts?.length || 0, "products");
                if (!categoryProducts || categoryProducts.length === 0) return null;
                
                return (
                  <div key={category} className="space-y-3">
                    <h4 className="text-md font-semibold text-gray-300 border-b border-gray-700 pb-2">
                      {category} ({categoryProducts.length})
                    </h4>
                    
                    <div className="space-y-3">
                      {categoryProducts.map((product) => {
                        const quantity = selectedCombos[product.id] || 0;
                        console.log("🍿 Rendering product:", product.name, "in category:", category);
                        return (
                          <div key={product.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h5 className="font-semibold text-white">{product.name}</h5>
                                <p className="text-sm text-gray-400 mt-1">{product.description || "No description"}</p>
                                <p className="text-red-400 font-bold mt-2">
                                  {parseFloat(product.price).toLocaleString()} ₫
                                </p>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleComboQuantityChange(product.id, -1)}
                                  disabled={quantity === 0}
                                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                    quantity === 0 
                                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                                      : 'bg-red-600 text-white hover:bg-red-700'
                                  }`}
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                
                                <span className="text-white font-bold min-w-[2rem] text-center">
                                  {quantity}
                                </span>
                                
                                <button
                                  onClick={() => handleComboQuantityChange(product.id, 1)}
                                  className="w-8 h-8 rounded-full bg-red-600 text-white hover:bg-red-700 flex items-center justify-center transition-colors"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-4">
                <ShoppingBag className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No Products Available</h3>
              <p className="text-gray-400">No products are currently available.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 p-4">
        <div className="relative">
          {/* Dark Card Panel */}
          <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-2">
                {/* Seats Total */}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Seats:</span>
                  <span className="text-white">{calculateSeatsTotal().toLocaleString()} ₫</span>
                </div>
                
                {/* Combos Total */}
                {Object.keys(selectedCombos).length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Products:</span>
                    <span className="text-white">{calculateCombosTotal().toLocaleString()} ₫</span>
                  </div>
                )}
                
                {/* Total */}
                <div className="flex justify-between text-lg font-bold border-t border-gray-700 pt-2">
                  <span className="text-white">Total:</span>
                  <span className="text-red-400">{calculateTotal().toLocaleString()} ₫</span>
                </div>
              </div>
              
              {/* Continue Button */}
              <div className="relative ml-4">
                <button
                  onClick={handleContinueToPayment}
                  className={`w-20 h-12 rounded-lg font-bold text-white transition-all duration-300 z-10 relative ${
                    selectedSeats.length > 0
                      ? 'bg-red-600 shadow-lg shadow-red-500/50 hover:bg-red-700 hover:scale-105'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Continue
                </button>
                {/* Glow effect */}
                {selectedSeats.length > 0 && (
                  <div className="absolute inset-0 w-20 h-12 rounded-lg bg-red-400/30 blur-lg animate-pulse z-0"></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}