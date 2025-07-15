"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import Modal from "@/components/ui/Modal/Modal";
import {
  Search,
  Trash2,
  Armchair,
  AlertCircle,
  Building2,
  Grid3X3,
  Users,
} from "lucide-react";
import {
  seatsApi,
  cinemaRoomsApi,
  seatTypesApi,
  Seat,
  CinemaRoom,
  SeatType,
  BulkCreateSeatDto,
  SeatSectionDto,
} from "@/api/modules/cinema-rooms";

export default function SeatManagement() {
  // State management
  const [seats, setSeats] = useState<Seat[]>([]);
  const [rooms, setRooms] = useState<CinemaRoom[]>([]);
  const [seatTypes, setSeatTypes] = useState<SeatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<string>("all");

  // Modal states
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [seatToDelete, setSeatToDelete] = useState<Seat | null>(null);

  // Form data
  const [bulkFormData, setBulkFormData] = useState<BulkCreateSeatDto>({
    seat_column: 8,
    sections: [
      {
        seat_type_id: seatTypes[0]?.id || 1,
        seat_rows: 5,
      },
    ],
    cinema_room_id: "",
  });

  // Load data
  const loadData = async () => {
    try {
      setLoading(true);
      const [seatsData, roomsData, seatTypesData] = await Promise.all([
        seatsApi.getAll(),
        cinemaRoomsApi.getAll(),
        seatTypesApi.getAll(),
      ]);

      setSeats(seatsData || []);
      setRooms(roomsData?.data?.filter((r: any) => !r.is_deleted) || []);
      setSeatTypes(seatTypesData || []);

      setError(null);
    } catch (err) {
      setError("Failed to load data");
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter seats
  const filteredSeats = seats.filter((seat) => {
    const matchesSearch =
      seat.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seat.seat_row.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seat.seat_column.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRoom =
      selectedRoom === "all" || seat.cinemaRoom?.id.toString() === selectedRoom;

    return matchesSearch && matchesRoom;
  });

  // Handle bulk creation
  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkFormData.cinema_room_id) {
      setError("Please select a cinema room");
      return;
    }

    try {
      setLoading(true);
      await seatsApi.createBulk(bulkFormData);
      await loadData();
      setShowBulkForm(false);
      setBulkFormData({
        seat_column: 8,
        sections: [
          {
            seat_type_id: seatTypes[0]?.id || 1,
            seat_rows: 5,
          },
        ],
        cinema_room_id: "",
      });
      setError(null);
    } catch (err) {
      setError("Failed to create seats");
      console.error("Error creating seats:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete
  const handleDeleteClick = (seat: Seat) => {
    setSeatToDelete(seat);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!seatToDelete) return;

    try {
      setLoading(true);
      await seatsApi.softDelete(seatToDelete.id);
      await loadData();
      setShowDeleteModal(false);
      setSeatToDelete(null);
      setError(null);
    } catch (err) {
      setError("Failed to delete seat");
      console.error("Error deleting seat:", err);
    } finally {
      setLoading(false);
    }
  };

  const getSeatStatusBadge = (seat: Seat) => {
    if (seat.is_deleted) {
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

  const getSeatTypeColor = (seatType: SeatType) => {
    const colors = {
      1: "bg-blue-500/20 text-blue-300 border-blue-500/30", // Standard
      2: "bg-purple-500/20 text-purple-300 border-purple-500/30", // VIP
      3: "bg-amber-500/20 text-amber-300 border-amber-500/30", // Premium
    };
    return (
      colors[seatType.id as keyof typeof colors] ||
      "bg-gray-500/20 text-gray-300 border-gray-500/30"
    );
  };

  if (loading && seats.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder="Search seats..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Room Filter */}
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
          >
            <option value="all">All Rooms</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id.toString()}>
                {room.cinema_room_name}
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => setShowBulkForm(true)}
            aria-label="Create seats in bulk"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Create Seats
          </Button>
        </div>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Armchair className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {seats.filter((s) => !s.is_deleted).length}
                </p>
                <p className="text-sm text-muted-foreground">Active Seats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Building2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{rooms.length}</p>
                <p className="text-sm text-muted-foreground">Active Rooms</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Users className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{seatTypes.length}</p>
                <p className="text-sm text-muted-foreground">Seat Types</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSeats.map((seat) => (
          <Card
            key={seat.id}
            className={`relative overflow-hidden transition-all hover:shadow-lg ${
              seat.is_deleted ? "opacity-60" : ""
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Armchair className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{seat.id}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Row {seat.seat_row}, Col {seat.seat_column}
                    </p>
                  </div>
                </div>
                {getSeatStatusBadge(seat)}
              </div>
            </CardHeader>

            <CardContent className="pt-0 space-y-3">
              <div className="text-xs text-muted-foreground">
                <p>Room: {seat.cinemaRoom?.cinema_room_name}</p>
                {seat.seatType && (
                  <Badge className={getSeatTypeColor(seat.seatType)}>
                    {seat.seatType.seat_type_name}
                  </Badge>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteClick(seat)}
                  disabled={seat.is_deleted}
                  aria-label={`Delete seat ${seat.id}`}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSeats.length === 0 && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <Armchair className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No seats found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedRoom !== "all"
                ? "No seats match your filters."
                : "Get started by creating seats for your cinema rooms."}
            </p>
            {!searchTerm && selectedRoom === "all" && (
              <Button
                onClick={() => setShowBulkForm(true)}
                aria-label="Create seats in bulk"
              >
                <Grid3X3 className="h-4 w-4 mr-2" />
                Create Seats
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create Seats Form Modal */}
      <Modal
        isOpen={showBulkForm}
        onClose={() => setShowBulkForm(false)}
        title="Create Seats"
      >
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Cinema Room *
            </label>
            <select
              value={bulkFormData.cinema_room_id}
              onChange={(e) =>
                setBulkFormData({
                  ...bulkFormData,
                  cinema_room_id: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              required
            >
              <option value="">Select a room</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id.toString()}>
                  {room.cinema_room_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Number of Rows *
              </label>
              <Input
                type="number"
                min="1"
                max="26"
                value={bulkFormData.sections[0]?.seat_rows || 5}
                onChange={(e) =>
                  setBulkFormData({
                    ...bulkFormData,
                    sections: [
                      {
                        ...bulkFormData.sections[0],
                        seat_rows: parseInt(e.target.value) || 1,
                      },
                    ],
                  })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Seats per Row *
              </label>
              <Input
                type="number"
                min="1"
                max="50"
                value={bulkFormData.seat_column}
                onChange={(e) =>
                  setBulkFormData({
                    ...bulkFormData,
                    seat_column: parseInt(e.target.value) || 1,
                  })
                }
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Seat Type *
            </label>
            <select
              value={bulkFormData.sections[0]?.seat_type_id || 1}
              onChange={(e) =>
                setBulkFormData({
                  ...bulkFormData,
                  sections: [
                    {
                      ...bulkFormData.sections[0],
                      seat_type_id: parseInt(e.target.value),
                    },
                  ],
                })
              }
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              required
            >
              {seatTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.seat_type_name} -{" "}
                  {type.seat_type_price.toLocaleString()} VND
                </option>
              ))}
            </select>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              This will create{" "}
              <strong>
                {(bulkFormData.sections[0]?.seat_rows || 0) *
                  bulkFormData.seat_column}
              </strong>{" "}
              seats ({bulkFormData.sections[0]?.seat_rows || 0} rows ×{" "}
              {bulkFormData.seat_column} columns)
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {loading ? <Spinner /> : "Create Seats"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowBulkForm(false)}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Seat"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Delete Seat</p>
              <p className="text-sm text-red-700">
                This seat will be soft deleted and can be restored later.
              </p>
            </div>
          </div>

          {seatToDelete && (
            <p className="text-sm text-muted-foreground">
              Seat: <strong>{seatToDelete.id}</strong> in{" "}
              {seatToDelete.cinemaRoom?.cinema_room_name}
            </p>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? <Spinner /> : "Delete Seat"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
