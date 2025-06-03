"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-xl">Cinema room list</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between mb-4">
            <Button asChild>
              <Link href="/cinema-rooms/new">+ Add new</Link>
            </Button>
            <Input
              placeholder="Search..."
              className="w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead>
                <tr className="bg-muted">
                  <th className="px-3 py-2 border">#</th>
                  <th className="px-3 py-2 border">Cinema room ID</th>
                  <th className="px-3 py-2 border">Cinema room</th>
                  <th className="px-3 py-2 border">Seat quantity</th>
                  <th className="px-3 py-2 border">Seat detail</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.map((room, idx) => (
                  <tr key={room.id} className="hover:bg-accent">
                    <td className="px-3 py-2 border">{idx + 1}</td>
                    <td className="px-3 py-2 border">{room.id}</td>
                    <td className="px-3 py-2 border">{room.name}</td>
                    <td className="px-3 py-2 border">{room.seats}</td>
                    <td className="px-3 py-2 border">
                      <Link
                        href={`/admin/cinema-rooms/${room.id}`}
                        className="text-primary hover:underline"
                      >
                        Seat detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination (giả lập) */}
          <div className="flex justify-end mt-4 gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="bg-primary text-white">
              1
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}