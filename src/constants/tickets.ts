import { Ticket, Theater } from "@/api/types";

export const MOCK_THEATERS: Theater[] = [
  {
    id: "theater-1",
    name: "Grand Cinema Hall 1",
    location: "Downtown Plaza",
    capacity: 200,
    amenities: ["IMAX", "Dolby Atmos", "Recliner Seats"],
  },
  {
    id: "theater-2",
    name: "Premium Theater 2",
    location: "Mall Complex",
    capacity: 150,
    amenities: ["4DX", "Premium Sound", "VIP Lounge"],
  },
  {
    id: "theater-3",
    name: "Classic Cinema 3",
    location: "City Center",
    capacity: 180,
    amenities: ["Digital Projection", "Surround Sound"],
  },
];

export const TICKET_STATUS_COLORS = {
  valid: "bg-green-100 text-green-800 border-green-200",
  used: "bg-gray-100 text-gray-800 border-gray-200",
} as const;

export const SEAT_TYPE_COLORS = {
  "Standard Seat": "bg-slate-100 text-slate-800 border-slate-200",
  "VIP Seat": "bg-amber-100 text-amber-800 border-amber-200",
  "Couple Seat": "bg-pink-100 text-pink-800 border-pink-200",
  "Premium Seat": "bg-purple-100 text-purple-800 border-purple-200",
  default: "bg-gray-100 text-gray-800 border-gray-200",
} as const;

export const TICKET_TYPE_COLORS = {
  "Standard Ticket": "bg-blue-100 text-blue-800 border-blue-200",
  "Student Ticket": "bg-green-100 text-green-800 border-green-200",
  "Senior Ticket": "bg-orange-100 text-orange-800 border-orange-200",
  "VIP Ticket": "bg-purple-100 text-purple-800 border-purple-200",
  adult: "bg-indigo-100 text-indigo-800 border-indigo-200",
  student: "bg-emerald-100 text-emerald-800 border-emerald-200",
  senior: "bg-amber-100 text-amber-800 border-amber-200",
  default: "bg-gray-100 text-gray-800 border-gray-200",
} as const;
