"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Building2,
  AlertCircle,
  Archive,
} from "lucide-react";
import {
  cinemaRoomsApi,
  CinemaRoom,
  CreateCinemaRoomDto,
  UpdateCinemaRoomDto,
} from "@/api/modules/cinema-rooms";
import RoomForm from "../../../components/admin/cinema-rooms/RoomForm";
import RoomDetailModal from "../../../components/admin/cinema-rooms/RoomDetailModal";

export default function RoomManagement() {
  const [rooms, setRooms] = useState<CinemaRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<CinemaRoom | null>(null);
  const [showRoomDetail, setShowRoomDetail] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<CinemaRoom | null>(null);

  // Load rooms
  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await cinemaRoomsApi.getAll();
      setRooms(data || []);
      setError(null);
    } catch (err) {
      setError("Failed to load cinema rooms");
      console.error("Error loading rooms:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  // Filter rooms based on search
  const filteredRooms = rooms.filter((room) =>
    room.cinema_room_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle form submission
  const handleFormSubmit = async (
    data: CreateCinemaRoomDto | UpdateCinemaRoomDto
  ) => {
    try {
      setLoading(true);
      if (editingRoom) {
        await cinemaRoomsApi.update(
          editingRoom.id,
          data as UpdateCinemaRoomDto
        );
      } else {
        await cinemaRoomsApi.create(data as CreateCinemaRoomDto);
      }

      await loadRooms();
      setShowForm(false);
      setEditingRoom(null);
      setError(null);
    } catch (err) {
      setError(editingRoom ? "Failed to update room" : "Failed to create room");
      console.error("Error submitting form:", err);
      throw err; // Re-throw to let form handle the error
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (room: CinemaRoom) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  // Handle create new
  const handleCreate = () => {
    setEditingRoom(null);
    setShowForm(true);
  };

  // Cancel form
  const handleCancel = () => {
    setShowForm(false);
    setEditingRoom(null);
    setError(null);
  };

  // Handle room detail view
  const handleViewRoomDetail = (room: CinemaRoom) => {
    setSelectedRoom(room);
    setShowRoomDetail(true);
  };

  // Close room detail modal
  const handleCloseRoomDetail = () => {
    setShowRoomDetail(false);
    setSelectedRoom(null);
  };

  const getRoomStatusBadge = (room: CinemaRoom) => {
    if (room.is_deleted) {
      return (
        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
          Deleted
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
        Active
      </Badge>
    );
  };

  if (loading && rooms.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search rooms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          onClick={handleCreate}
          className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Room
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rooms List/Table */}
      <Card>
        <CardHeader>
          <CardTitle>Rooms</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Room Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Seats
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-border">
                {filteredRooms.map((room) => (
                  <tr
                    key={room.id}
                    className={room.is_deleted ? "opacity-60" : ""}
                  >
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-foreground">
                      {room.cinema_room_name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {room.id}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getRoomStatusBadge(room)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {room.seats ? room.seats.length : 0}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleViewRoomDetail(room)}
                          disabled={room.is_deleted}
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                          size="sm"
                        >
                          <Building2 className="h-4 w-4 mr-1" />
                          Manage Seats
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(room)}
                          disabled={room.is_deleted}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRooms.length === 0 && !loading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-8 text-muted-foreground"
                    >
                      {searchTerm
                        ? "No rooms match your search."
                        : "No rooms found. Add your first cinema room!"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Room Form Component */}
      <RoomForm
        isOpen={showForm}
        onClose={handleCancel}
        onSubmit={handleFormSubmit}
        editingRoom={editingRoom}
        loading={loading}
      />

      {/* Room Detail Modal */}
      <RoomDetailModal
        isOpen={showRoomDetail}
        onClose={handleCloseRoomDetail}
        room={selectedRoom}
        onUpdate={loadRooms}
      />
    </div>
  );
}
