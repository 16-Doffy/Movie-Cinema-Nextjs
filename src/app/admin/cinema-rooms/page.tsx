"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import {
  PageHeader,
  ActionBar,
  RoomsTable,
  Pagination,
  StatsCards
} from "@/components/rooms-management";
import { Room } from "@/components/rooms-management/types";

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
      <div className="container mx-auto py-8 px-4 relative z-10">
        <div className="animate-fade-in-up">
          <Card className="glass-effect-ultra border-primary/30 shadow-2xl hover-lift">
            <PageHeader />
            <CardContent className="space-y-6">
              <ActionBar 
                search={search} 
                onSearchChange={setSearch} 
              />
              <RoomsTable rooms={filteredRooms} />
              <Pagination 
                currentPage={1}
                filteredCount={filteredRooms.length}
                totalCount={cinemaRooms.length}
              />
              <StatsCards rooms={cinemaRooms} />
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