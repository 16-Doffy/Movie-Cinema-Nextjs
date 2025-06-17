"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Film, 
  Plus, 
  Search, 
  Building, 
  Armchair, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  Hash
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const cinemaRooms = [
  { id: 1, name: "Cinema room 1", seats: 60 },
  { id: 2, name: "Cinema room 2", seats: 60 },
  { id: 3, name: "Cinema room 3", seats: 60 },
  { id: 4, name: "Cinema room 4", seats: 60 },
  { id: 23, name: "Test", seats: 60 },
  { id: 25, name: "Test", seats: 55 },
];

export default function CinemaRoomListPage() {
  const [search, setSearch] = useState("");

  const filteredRooms = cinemaRooms.filter((room) =>
    room.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background bg-stars-pattern relative overflow-hidden">
      <div className="absolute inset-0 bg-bubble-pattern-subtle animate-bubble-shift opacity-30 pointer-events-none"></div>
      
      <div className="container mx-auto py-8 px-4 relative z-10">
        <div className="animate-fade-in-up">
          <Card className="glass-effect-ultra border-primary/30 shadow-2xl hover-lift">
            <CardHeader className="relative overflow-hidden">
              <div className="absolute inset-0 opacity-20"></div>
              <CardTitle className="text-center text-3xl font-bold text-gradient relative z-10 flex items-center justify-center gap-2">
                <Film className="w-8 h-8" />
                Cinema Room Management
              </CardTitle>
              <p className="text-center text-muted-foreground mt-2">
                Manage your cinema rooms and their seating arrangements </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Action Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 animate-slide-in-right animation-delay-200">
                <Button 
                  asChild 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg hover-scale transition-all duration-300 shadow-lg"
                >
                  <Link href="/cinema-rooms/new" className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add New Room
                  </Link>
                </Button>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search rooms..."
                    className="w-64 pl-10 bg-input/50 border-border/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <div className="absolute inset-0 bg-shimmer opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded"></div>
                </div>
              </div>

              {/* Table Container */}
              <div className="animate-fade-in animation-delay-300">
                <div className="glass-effect rounded-lg overflow-hidden border border-primary/20">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-primary/10 backdrop-blur-sm border-b border-primary/20">
                          <th className="px-4 py-3 text-left font-semibold text-foreground border-r border-primary/10">#</th>
                          <th className="px-4 py-3 text-left font-semibold text-foreground border-r border-primary/10">Room ID</th>
                          <th className="px-4 py-3 text-left font-semibold text-foreground border-r border-primary/10">Room Name</th>
                          <th className="px-4 py-3 text-left font-semibold text-foreground border-r border-primary/10">Seats</th>
                          <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {filteredRooms.map((room, idx) => (
                          <tr 
                            key={room.id} 
                            className="hover:bg-primary/5 transition-all duration-300 animate-fade-in hover-lift"
                            style={{ animationDelay: `${idx * 0.1}s` }}
                          >
                            <td className="px-4 py-3 border-r border-border/20 text-muted-foreground font-medium">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 border-r border-border/20">
                              <span className="bg-primary/20 text-primary px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                                <Hash className="w-3 h-3" />
                                {room.id}
                              </span>
                            </td>
                            <td className="px-4 py-3 border-r border-border/20 font-medium text-foreground">
                              {room.name}
                            </td>
                            <td className="px-4 py-3 border-r border-border/20">
                              <div className="flex items-center gap-2">
                                <Armchair className="w-4 h-4 text-muted-foreground" />
                                <span className="font-semibold text-foreground">{room.seats}</span>
                                <span className="text-xs text-muted-foreground">seats</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Link
                                href={`/admin/cinema-rooms/${room.id}`}
                                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-all duration-300 hover-scale px-3 py-1 rounded-md hover:bg-primary/10"
                              >
                                <Eye className="w-4 h-4" />
                                Seat Details
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Enhanced Pagination */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 animate-slide-in-left animation-delay-500">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="text-primary font-semibold">{filteredRooms.length}</span> of {cinemaRooms.length} rooms
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled
                    className="glass-effect border-primary/30 hover:bg-primary/10 transition-all duration-300"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                  >
                    1
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled
                    className="glass-effect border-primary/30 hover:bg-primary/10 transition-all duration-300"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 animate-fade-in animation-delay-700">
                <div className="glass-effect p-4 rounded-lg border border-primary/20 hover-lift">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <Building className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Rooms</p>
                      <p className="text-xl font-bold text-primary">{cinemaRooms.length}</p>
                    </div>
                  </div>
                </div>
                
                <div className="glass-effect p-4 rounded-lg border border-primary/20 hover-lift">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <Armchair className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Seats</p>
                      <p className="text-xl font-bold text-primary">
                        {cinemaRooms.reduce((sum, room) => sum + room.seats, 0)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="glass-effect p-4 rounded-lg border border-primary/20 hover-lift">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Capacity</p>
                      <p className="text-xl font-bold text-primary">
                        {Math.round(cinemaRooms.reduce((sum, room) => sum + room.seats, 0) / cinemaRooms.length)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Floating Decorative Elements */}
      <div className="fixed top-20 left-10 w-4 h-4 bg-primary/30 rounded-full animate-bubble-float animation-delay-1000"></div>
      <div className="fixed top-40 right-20 w-6 h-6 bg-primary/20 rounded-full animate-bubble-pulse animation-delay-500"></div>
      <div className="fixed bottom-20 left-1/4 w-3 h-3 bg-primary/40 rounded-full animate-float animation-delay-300"></div>
      <div className="fixed bottom-40 right-1/3 w-5 h-5 bg-primary/25 rounded-full animate-bubble-float"></div>
    </div>
  );
}