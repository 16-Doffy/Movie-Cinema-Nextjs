import { Armchair, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RoomsTableProps, Room } from "./types";

export function RoomsTable({ rooms }: RoomsTableProps) {
  return (
    <div className="animate-fade-in animation-delay-300 w-fullfull">
      <div className="glass-effect rounded-lg overflow-hidden border border-primary/20">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm">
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
              {rooms.map((room: Room, idx: number) => (
                <tr 
                  key={room.id}
                  className="hover:bg-primary/5 transition-all duration-300 animate-fade-in hover-lift"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <td className="px-4 py-3 border-r border-border/20 text-muted-foreground font-medium">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 border-r border-border/20">#{room.id}</td>
                  <td className="px-4 py-3 border-r border-border/20">{room.name}</td>
                  <td className="px-4 py-3 border-r border-border/20">
                    <div className="flex items-center gap-1">
                      <Armchair className="w-4 h-4 text-muted-foreground" />
                      {room.seats}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Button asChild variant="ghost">
                      <Link href={`/admin/cinema-rooms/${room.id}`} className="flex items-center gap-2">
                        <Eye className="w-4 h-4"/>
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}