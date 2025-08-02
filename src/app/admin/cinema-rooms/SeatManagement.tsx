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
  BulkSeatOperationDto,
  BulkSeatIdsDto,
} from "@/api/modules/cinema-rooms";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";

export default function SeatManagement() {
  // State management
  const [seats, setSeats] = useState<Seat[]>([]);
  const [rooms, setRooms] = useState<CinemaRoom[]>([]);
  const [seatTypes, setSeatTypes] = useState<SeatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<string>("all");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

  // Modal states
  const [showBulkForm, setShowBulkForm] = useState(false);

  // Bulk operation states
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [showBulkRestoreModal, setShowBulkRestoreModal] = useState(false);
  const [bulkUpdateData, setBulkUpdateData] = useState<{
    seat_type_id: string;
  }>({
    seat_type_id: "",
  });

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
  const loadData = async (roomId: number | null) => {
    try {
      setLoading(true);

      let seatsData: Seat[] = [];
      if (roomId === null || selectedRoom === "all") {
        // Load all seats for all rooms
        try {
          seatsData = await seatsApi.getUser();
        } catch (seatError) {
          console.error("Failed to load all seats:", seatError);
          seatsData = [];
        }
      } else {
        // Load seats for specific room
        try {
          seatsData = await seatsApi.getByRoomId(roomId);
        } catch (seatError) {
          console.error("Failed to load room seats:", seatError);
          seatsData = [];
        }
      }

      const [roomsData, seatTypesData] = await Promise.all([
        cinemaRoomsApi.getAll(),
        seatTypesApi.getAll(),
      ]);

      setSeats(seatsData || []);
      setRooms(roomsData?.data?.filter((r: any) => !r.is_deleted) || []);
      setSeatTypes(seatTypesData || []);
      setError(null);
    } catch (err) {
      setError("Failed to load data: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRoom === "all") {
      loadData(null);
    } else if (selectedRoomId !== null) {
      loadData(selectedRoomId);
    }
  }, [selectedRoom, selectedRoomId]);

  // Initial load
  useEffect(() => {
    loadData(null);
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
      await loadData(selectedRoomId);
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
    } finally {
      setLoading(false);
    }
  };

  // Bulk operation handlers
  const handleSeatSelection = (seatId: string) => {
    setSelectedSeats((prev) => {
      const newSelection = prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId];

      return newSelection;
    });
  };

  const handleSelectAll = () => {
    const activeSeats = filteredSeats.filter((seat) => !seat.is_deleted);
    setSelectedSeats(activeSeats.map((seat) => seat.id));
  };

  const handleSelectAllDeleted = () => {
    const deletedSeats = filteredSeats.filter((seat) => seat.is_deleted);
    setSelectedSeats(deletedSeats.map((seat) => seat.id));
  };

  const handleClearSelection = () => {
    setSelectedSeats([]);
  };

  const handleBulkUpdate = async () => {
    if (selectedSeats.length === 0 || !bulkUpdateData.seat_type_id) {
      setError("Please select seats and a seat type");
      console.warn("Validation failed: missing seat or type");
      return;
    }

    try {
      console.log("Updating with:", selectedSeats, bulkUpdateData.seat_type_id);
      setLoading(true);

      const updateData: BulkSeatOperationDto = {
        seat_ids: selectedSeats,
        updates: {
          seat_type_id: bulkUpdateData.seat_type_id,
        },
      };

      console.log("Sending to API:", updateData);
      const result = await seatsApi.bulkUpdate(updateData);
      console.log("Update result:", result);

      await loadData(selectedRoomId);
      setShowBulkUpdateModal(false);
      setSelectedSeats([]);
      setBulkUpdateData({ seat_type_id: "" });
      setError(null);
    } catch (err) {
      console.error("Bulk update error:", err);
      setError("Failed to update seats: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedSeats.length === 0) {
      setError("Please select seats to delete");
      return;
    }

    // Get room ID from the first selected seat
    const firstSeat = seats.find((seat) => seat.id === selectedSeats[0]);
    if (!firstSeat?.cinemaRoom?.id) {
      setError("Unable to determine room for selected seats");
      return;
    }

    try {
      setLoading(true);
      const deleteData: BulkSeatIdsDto = {
        room_id: firstSeat.cinemaRoom.id.toString(),
        seat_ids: selectedSeats,
      };

      await seatsApi.bulkDelete(deleteData);
      await loadData(selectedRoomId);
      setShowBulkDeleteModal(false);
      setSelectedSeats([]);
      setError(null);
    } catch (err) {
      setError("Failed to delete seats: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkRestore = async () => {
    if (selectedSeats.length === 0) {
      setError("Please select seats to restore");
      return;
    }

    // Get room ID from the first selected seat
    const firstSeat = seats.find((seat) => seat.id === selectedSeats[0]);
    if (!firstSeat?.cinemaRoom?.id) {
      setError("Unable to determine room for selected seats");
      return;
    }

    try {
      setLoading(true);
      const restoreData: BulkSeatIdsDto = {
        room_id: firstSeat.cinemaRoom.id.toString(),
        seat_ids: selectedSeats,
      };

      await seatsApi.bulkRestore(restoreData);
      await loadData(selectedRoomId);
      setShowBulkRestoreModal(false);
      setSelectedSeats([]);
      setError(null);
    } catch (err) {
      setError("Failed to restore  deleted seats: " + (err as Error).message);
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
            onChange={(e) => {
              const value = e.target.value;
              setSelectedRoom(value);
              if (value === "all") {
                setSelectedRoomId(null);
              } else {
                setSelectedRoomId(parseInt(value));
              }
            }}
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
          <Button
            onClick={() => loadData(selectedRoomId)}
            variant="outline"
            aria-label="Refresh data"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Bulk Selection Controls */}
      {selectedSeats.length > 0 && (
        <Card className="border-blue-500/30 bg-blue-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-blue-400" />
                <p className="text-blue-400 font-medium">
                  {selectedSeats.length} seat
                  {selectedSeats.length !== 1 ? "s" : ""} selected
                </p>
              </div>
              <div className="flex gap-2">
                {selectedSeats.some((id) => {
                  const seat = seats.find((s) => s.id === id);
                  return seat && !seat.is_deleted;
                }) && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowBulkUpdateModal(true)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                    >
                      Update Type
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowBulkDeleteModal(true)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete Selected
                    </Button>
                  </>
                )}
                {selectedSeats.some((id) => {
                  const seat = seats.find((s) => s.id === id);
                  return seat && seat.is_deleted;
                }) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBulkRestoreModal(true)}
                    className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                  >
                    <Armchair className="h-3 w-3 mr-1" />
                    Restore Selected
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearSelection}
                  className="text-gray-600 hover:text-gray-700 hover:bg-gray-50 border-gray-200"
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selection Controls */}
      <div className="flex items-center justify-between bg-muted/30 p-4 rounded-lg">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSelectAll}
            disabled={
              filteredSeats.filter((seat) => !seat.is_deleted).length === 0
            }
          >
            Select All Active
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSelectAllDeleted}
            disabled={
              filteredSeats.filter((seat) => seat.is_deleted).length === 0
            }
          >
            Select All Deleted
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearSelection}
            disabled={selectedSeats.length === 0}
          >
            Clear Selection
          </Button>
        </div>
        {selectedSeats.length > 0 && (
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              {selectedSeats.length} of {filteredSeats.length} seats selected
            </p>
            <Button
              onClick={() => setShowBulkUpdateModal(true)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Update Type
            </Button>
            <Button
              onClick={() => setShowBulkDeleteModal(true)}
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete Selected
            </Button>
            <Button
              onClick={() => setShowBulkRestoreModal(true)}
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Armchair className="h-3 w-3 mr-1" />
              Restore Deleted
            </Button>
          </div>
        )}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
              <div className="p-2 rounded-lg bg-red-500/10">
                <Trash2 className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {seats.filter((s) => s.is_deleted).length}
                </p>
                <p className="text-sm text-muted-foreground">Deleted Seats</p>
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

      {/* Instructions */}
      <Card className="border-blue-200 bg-blue-50/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900 mb-1">
                How to manage seats:
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>
                  • <strong>Select seats:</strong> Click on seat cards or use
                  checkboxes to select multiple seats (including deleted ones)
                </li>
                <li>
                  • <strong>Bulk operations:</strong> Use "Select All Active" to
                  select all active seats, or "Select All Deleted" to select
                  deleted seats
                </li>
                <li>
                  • <strong>Operations:</strong> Update type, delete active
                  seats, or restore deleted seats
                </li>
                <li>
                  • <strong>Visual feedback:</strong> Selected seats are
                  highlighted with a blue ring and background, deleted seats
                  appear with reduced opacity
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSeats.map((seat) => (
          <Card
            key={seat.id}
            className={`relative overflow-hidden transition-all hover:shadow-lg cursor-pointer ${
              seat.is_deleted ? "opacity-60" : ""
            } ${
              selectedSeats.includes(seat.id)
                ? "ring-2 ring-blue-500 bg-blue-50/50"
                : ""
            }`}
            onClick={() => handleSeatSelection(seat.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedSeats.includes(seat.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleSeatSelection(seat.id);
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div
                    className={`p-2 rounded-lg ${
                      selectedSeats.includes(seat.id)
                        ? "bg-blue-500/20"
                        : "bg-primary/10"
                    }`}
                  >
                    <Armchair
                      className={`h-4 w-4 ${
                        selectedSeats.includes(seat.id)
                          ? "text-blue-600"
                          : "text-primary"
                      }`}
                    />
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

      {/* Bulk Update Modal */}
      <Modal
        isOpen={showBulkUpdateModal}
        onClose={() => setShowBulkUpdateModal(false)}
        title="Bulk Update Seat Types"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-lg bg-blue-50 border border-blue-200">
            <AlertCircle className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-800">Update Seat Types</p>
              <p className="text-sm text-blue-700">
                Update the seat type for {selectedSeats.length} selected seat
                {selectedSeats.length !== 1 ? "s" : ""}.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              New Seat Type *
            </label>
            <select
              value={bulkUpdateData.seat_type_id}
              onChange={(e) =>
                setBulkUpdateData({
                  ...bulkUpdateData,
                  seat_type_id: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              required
            >
              <option value="">Select a seat type</option>
              {seatTypes.map((type) => (
                <option key={type.id} value={type.id.toString()}>
                  {type.seat_type_name} -{" "}
                  {type.seat_type_price.toLocaleString()} VND
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleBulkUpdate}
              disabled={loading || !bulkUpdateData.seat_type_id}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? <Spinner /> : "Update Seats"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowBulkUpdateModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Bulk Delete Modal */}
      <ConfirmationModal
        isOpen={showBulkDeleteModal}
        onClose={() => setShowBulkDeleteModal(false)}
        onConfirm={handleBulkDelete}
        title="Bulk  Delete Seats"
        message={`This will  delete ${selectedSeats.length} selected seat${
          selectedSeats.length !== 1 ? "s" : ""
        }. They will be hidden but can be restored later. Please make sure this is what you want to do.`}
        confirmText=" Delete Seats"
        cancelText="Cancel"
        variant="danger"
        loading={loading}
        icon="delete"
      />

      {/* Bulk Restore Modal */}
      <ConfirmationModal
        isOpen={showBulkRestoreModal}
        onClose={() => setShowBulkRestoreModal(false)}
        onConfirm={handleBulkRestore}
        title="Bulk Restore  Deleted Seats"
        message={`This will restore ${selectedSeats.length}  deleted seat${
          selectedSeats.length !== 1 ? "s" : ""
        } to active status. They will be available for booking again.`}
        confirmText="Restore  Deleted Seats"
        cancelText="Cancel"
        variant="success"
        loading={loading}
        icon="restore"
      />
    </div>
  );
}
