"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import {
  Building2,
  Armchair,
  Grid3X3,
  X,
  RotateCcw,
  Save,
  Trash2,
  Monitor,
  Users,
  AlertCircle,
  CheckCircle,
  Maximize2,
  Minimize2,
  Palette,
} from "lucide-react";
import { CinemaRoom, SeatType } from "@/api/modules/cinema-rooms";
import { useSeatManagement } from "@/hooks/features/use-seat-management";
import { seatsApi } from "@/api/modules/cinema-rooms";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: CinemaRoom | null;
  onUpdate?: () => void;
  seatTypes: SeatType[];
  seatTypesError?: string | null;
  onCoupleSeatWarning?: (
    warning: {
      isOpen: boolean;
      selectedCount: number;
      onCorrect: () => void;
    } | null
  ) => void;
}

export default function RoomDetailModal({
  isOpen,
  onClose,
  room,
  onUpdate,
  seatTypes,
  seatTypesError,
  onCoupleSeatWarning,
}: RoomDetailModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedExistingSeats, setSelectedExistingSeats] = useState<string[]>(
    []
  );
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [showBulkRestoreModal, setShowBulkRestoreModal] = useState(false);
  const [interactionMode, setInteractionMode] = useState<
    "create" | "delete" | "update"
  >("create");

  const {
    loading,
    error,
    seats,
    layoutRows,
    layoutCols,
    seatLayout,
    selectedSeatType,

    selectedSeats,
    existingSeatsCount,
    deletedSeatsCount,
    totalSeatsCount,
    coupleSeatWarning,
    setLayoutRows,
    setLayoutCols,
    setSelectedSeatType,
    setError,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleCellClick,
    clearLayout,
    handleCreateSeats,
    handleDeleteSeat,
    getCellStyle,
    refreshSeatsData, // Add the refresh function
  } = useSeatManagement({
    room,
    seatTypes,
    isOpen,
    onUpdate,
  });

  // Pass couple seat warning to parent
  useEffect(() => {
    if (onCoupleSeatWarning) {
      onCoupleSeatWarning(coupleSeatWarning);
    }
  }, [coupleSeatWarning, onCoupleSeatWarning]);

  // Global mouse up handler for drag functionality
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      // Only needed for create mode drag functionality
      // No drag state to reset for delete/update modes
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);

  // Bulk selection handlers for existing seats
  const handleExistingSeatSelection = (seatId: string) => {
    setSelectedExistingSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId]
    );
  };

  const handleSelectAllExisting = () => {
    const existingSeatIds = seats
      .filter((seat) => !seat.is_deleted)
      .map((seat) => seat.id);
    setSelectedExistingSeats(existingSeatIds);
  };

  const handleSelectAllDeleted = () => {
    const deletedSeatIds = seats
      .filter((seat) => seat.is_deleted)
      .map((seat) => seat.id);
    setSelectedExistingSeats(deletedSeatIds);
  };

  const handleClearExistingSelection = () => {
    setSelectedExistingSeats([]);
  };

  const handleBulkDeleteExisting = async () => {
    if (selectedExistingSeats.length === 0) {
      setError("Please select seats to delete");
      return;
    }

    try {
      const deleteData = {
        room_id: room?.id.toString() || "",
        seat_ids: selectedExistingSeats,
      };

      await seatsApi.bulkDelete(deleteData);

      // Use the refresh function to ensure complete data reload
      await refreshSeatsData();

      setShowBulkDeleteModal(false);
      setSelectedExistingSeats([]);
      setError(null);
    } catch (err) {
      setError("Failed to delete seats: " + (err as Error).message);
    }
  };

  const handleBulkRestoreExisting = async () => {
    if (selectedExistingSeats.length === 0) {
      setError("Please select seats to restore");
      return;
    }

    try {
      const restoreData = {
        room_id: room?.id.toString() || "",
        seat_ids: selectedExistingSeats,
      };

      await seatsApi.bulkRestore(restoreData);

      // Use the refresh function to ensure complete data reload
      await refreshSeatsData();

      setShowBulkRestoreModal(false);
      setSelectedExistingSeats([]);
      setError(null);
    } catch (err) {
      setError("Failed to restore  deleted seats: " + (err as Error).message);
    }
  };

  const handleBulkUpdateExisting = async () => {
    if (selectedExistingSeats.length === 0) {
      setError("Please select seats to update");
      return;
    }

    try {
      const updateData = {
        seat_ids: selectedExistingSeats,
        updates: {
          seat_type_id: selectedSeatType.toString(),
        },
      };

      await seatsApi.bulkUpdate(updateData);

      // Use the refresh function to ensure complete data reload
      await refreshSeatsData();

      setSelectedExistingSeats([]);
      setError(null);
    } catch (err) {
      setError("Failed to update seats: " + (err as Error).message);
    }
  };

  const getSeatTypeColor = (seatType: SeatType) => {
    const colors = {
      1: "bg-gradient-to-r from-blue-500/30 to-blue-600/30 text-blue-200 border-blue-500/40",
      2: "bg-gradient-to-r from-purple-500/30 to-purple-600/30 text-purple-200 border-purple-500/40",
      3: "bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-amber-200 border-amber-500/40",
    };
    return (
      colors[seatType.id as keyof typeof colors] ||
      "bg-gradient-to-r from-slate-500/30 to-slate-600/30 text-slate-200 border-slate-500/40"
    );
  };

  if (!isOpen || !room) return null;

  // Show error if no seat types provided
  if (!seatTypes || seatTypes.length === 0) {
    return (
      <div className="fixed inset-0 bg-background/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-fade-in">
        <Card className="w-full max-w-md mx-auto relative overflow-hidden glass-effect border border-red-500/30 shadow-2xl shadow-red-500/10">
          <CardHeader className="bg-gradient-to-r from-red-500/10 via-transparent to-red-500/10">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              No Seat Types Available
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-4 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <span className="text-red-500">
                {seatTypesError ||
                  "No seat types configured. Please add seat types first."}
              </span>
              <Button
                onClick={onClose}
                variant="outline"
                aria-label="Close modal"
                className="mt-2"
              >
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <Card
        className={`w-full ${
          isFullscreen ? "max-w-none h-[95vh]" : "max-w-7xl max-h-[90vh]"
        } overflow-hidden glass-effect border border-primary/20 shadow-2xl shadow-primary/5 backdrop-blur-xl animate-scale-in transition-all duration-500 flex flex-col`}
      >
        {/* Enhanced Header */}
        <CardHeader className="bg-gradient-to-r from-red-600/10 via-rose-600/10 to-red-600/10 border-b border-border/50 relative overflow-hidden">
          {/* Header Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            {/* <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cdefs%3E%3Cpattern id=\"grid\" width=\"20\" height=\"20\" patternUnits=\"userSpaceOnUse\"%3E%3Cpath d=\"M 20 0 L 0 0 0 20\" fill=\"none\" stroke=\"%23ffffff\" stroke-width=\"0.5\"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\"100%25\" height=\"100%25\" fill=\"url(%23grid)\"/%3E%3C/svg%3E')]" /> */}
          </div>

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-600/20 to-rose-600/20 backdrop-blur-sm border border-red-500/30">
                <Building2 className="h-7 w-7 text-red-400" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                  {room.cinema_room_name}
                </CardTitle>
                <div className="flex items-center gap-4 mt-1">
                  <Badge
                    variant="outline"
                    className="bg-background/50 border-border/50"
                  >
                    Room ID: {room.id}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="bg-background/50 border-border/50"
                  >
                    Seat Management & Layout Designer
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={refreshSeatsData}
                disabled={loading}
                className="text-muted-foreground hover:text-foreground glass-effect border border-border/30 hover:border-border/50"
                aria-label="Refresh seat data"
                title="Refresh seat data to get the latest information"
              >
                <RotateCcw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="text-muted-foreground hover:text-foreground glass-effect border border-border/30 hover:border-border/50"
                aria-label={
                  isFullscreen
                    ? "Exit fullscreen mode"
                    : "Enter fullscreen mode"
                }
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                disabled={loading}
                className="text-muted-foreground hover:text-foreground glass-effect border border-border/30 hover:border-border/50"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center justify-center mt-4 relative z-10">
            <div className="flex items-center gap-2 p-1 bg-muted/30 rounded-lg border border-border/30">
              <Button
                type="button"
                variant={interactionMode === "create" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setInteractionMode("create");
                  setSelectedExistingSeats([]);
                }}
                className={`px-3 py-1 text-sm font-medium transition-all duration-200 ${
                  interactionMode === "create"
                    ? "bg-green-600 hover:bg-green-700 text-white shadow-lg"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Grid3X3 className="h-4 w-4 mr-1" />
                Create
              </Button>
              <Button
                type="button"
                variant={interactionMode === "delete" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setInteractionMode("delete");
                  setSelectedExistingSeats([]);
                }}
                className={`px-3 py-1 text-sm font-medium transition-all duration-200 ${
                  interactionMode === "delete"
                    ? "bg-red-600 hover:bg-red-700 text-white shadow-lg"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
              <Button
                type="button"
                variant={interactionMode === "update" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setInteractionMode("update");
                  setSelectedExistingSeats([]);
                }}
                className={`px-3 py-1 text-sm font-medium transition-all duration-200 ${
                  interactionMode === "update"
                    ? "bg-purple-600 hover:bg-purple-700 text-white shadow-lg"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Save className="h-4 w-4 mr-1" />
                Update
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
          {/* Enhanced Error Display */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/30 flex items-center gap-3 glass-effect backdrop-blur-sm animate-shake">
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <h4 className="font-medium text-red-300">Error</h4>
                <p className="text-red-200 text-sm">{error}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setError(null)}
                className="ml-auto text-red-400 hover:text-red-300"
                aria-label="Dismiss error message"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="glass-effect border border-blue-500/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 group-hover:from-blue-500/30 group-hover:to-blue-600/30 transition-all duration-300">
                    <Armchair className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-400">
                      {existingSeatsCount}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Active Seats
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect border border-green-500/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-green-600/20 group-hover:from-green-500/30 group-hover:to-green-600/30 transition-all duration-300">
                    <Grid3X3 className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-400">
                      {selectedSeats.length}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      New Seats
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect border border-purple-500/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/20 group-hover:from-purple-500/30 group-hover:to-purple-600/30 transition-all duration-300">
                    <Users className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-400">
                      {totalSeatsCount + selectedSeats.length}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Total Capacity
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect border border-red-500/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-red-500/20 to-red-600/20 group-hover:from-red-500/30 group-hover:to-red-600/30 transition-all duration-300">
                    <Trash2 className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-400">
                      {deletedSeatsCount}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Deleted Seats
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect border border-orange-500/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500/20 to-orange-600/20 group-hover:from-orange-500/30 group-hover:to-orange-600/30 transition-all duration-300">
                    <Monitor className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-400">
                      {layoutRows}×{layoutCols}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Grid Size
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Control Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Layout Controls */}
            <Card className="glass-effect border border-primary/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300">
              <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Grid3X3 className="h-4 w-4 text-primary" />
                  </div>
                  Layout Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="layout-rows"
                      className="text-sm font-medium flex items-center gap-2"
                    >
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      Rows
                    </label>
                    <Input
                      id="layout-rows"
                      type="number"
                      min="1"
                      max="26"
                      value={layoutRows}
                      onChange={(e) =>
                        setLayoutRows(parseInt(e.target.value) || 8)
                      }
                      className="glass-effect border border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                      aria-label="Number of seat rows"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="layout-columns"
                      className="text-sm font-medium flex items-center gap-2"
                    >
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      Columns
                    </label>
                    <Input
                      id="layout-columns"
                      type="number"
                      min="1"
                      max="50"
                      value={layoutCols}
                      onChange={(e) =>
                        setLayoutCols(parseInt(e.target.value) || 12)
                      }
                      className="glass-effect border border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                      aria-label="Number of seat columns"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Seat Type Selection */}
            <Card className="glass-effect border border-primary/20 backdrop-blur-xl hover:glass-effect-strong transition-all duration-300">
              <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Palette className="h-4 w-4 text-primary" />
                  </div>
                  {interactionMode === "create" && "Seat Type & Actions"}
                  {interactionMode === "delete" && "Delete Seats"}
                  {interactionMode === "update" && "Update Seat Types"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {interactionMode === "create" && (
                  <>
                    <div className="space-y-2">
                      <label
                        htmlFor="seat-type-select"
                        className="text-sm font-medium flex items-center gap-2"
                      >
                        <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                        Seat Type
                      </label>
                      <select
                        id="seat-type-select"
                        value={selectedSeatType}
                        onChange={(e) =>
                          setSelectedSeatType(parseInt(e.target.value))
                        }
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background/50 text-foreground glass-effect focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                        aria-label="Select seat type for new seats"
                      >
                        {seatTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.seat_type_name} -{" "}
                            {type.seat_type_price.toLocaleString()} VND
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearLayout}
                        disabled={loading}
                        className="flex-1 glass-effect border border-border/50 hover:border-amber-500/50 hover:text-amber-400 transition-all duration-300"
                        aria-label="Clear all seat selections"
                      >
                        <RotateCcw
                          className="h-4 w-4 mr-2"
                          aria-hidden="true"
                        />
                        Clear
                      </Button>
                      <Button
                        onClick={handleCreateSeats}
                        disabled={loading || selectedSeats.length === 0}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-105"
                        aria-label={`Create ${selectedSeats.length} new seat${
                          selectedSeats.length !== 1 ? "s" : ""
                        }`}
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <Spinner />
                            <span>Creating...</span>
                          </div>
                        ) : (
                          <>
                            <Save className="h-4 w-4 mr-2" aria-hidden="true" />
                            Create {selectedSeats.length} Seat
                            {selectedSeats.length !== 1 ? "s" : ""}
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}

                {interactionMode === "delete" && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Delete Mode
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAllExisting}
                        disabled={
                          seats.filter((seat) => !seat.is_deleted).length === 0
                        }
                        className="flex-1 glass-effect border border-border/50 hover:border-red-500/50 hover:text-red-400 transition-all duration-300"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Select All Active
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAllDeleted}
                        disabled={
                          seats.filter((seat) => seat.is_deleted).length === 0
                        }
                        className="flex-1 glass-effect border border-border/50 hover:border-gray-500/50 hover:text-gray-400 transition-all duration-300"
                      >
                        <Armchair className="h-4 w-4 mr-2" />
                        Select All Deleted
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClearExistingSelection}
                        disabled={selectedExistingSeats.length === 0}
                        className="flex-1 glass-effect border border-border/50 hover:border-gray-500/50 hover:text-gray-400 transition-all duration-300"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Deselect All
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => setShowBulkDeleteModal(true)}
                        disabled={loading || selectedExistingSeats.length === 0}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-lg shadow-red-500/25 transition-all duration-300 hover:scale-105"
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <Spinner />
                            <span> Deleting...</span>
                          </div>
                        ) : (
                          <>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete {selectedExistingSeats.length} Seat
                            {selectedExistingSeats.length !== 1 ? "s" : ""}
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => setShowBulkRestoreModal(true)}
                        disabled={loading || selectedExistingSeats.length === 0}
                        className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg shadow-green-500/25 transition-all duration-300 hover:scale-105"
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <Spinner />
                            <span>Restoring...</span>
                          </div>
                        ) : (
                          <>
                            <Armchair className="h-4 w-4 mr-2" />
                            Restore {selectedExistingSeats.length} Seat
                            {selectedExistingSeats.length !== 1 ? "s" : ""}
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}

                {interactionMode === "update" && (
                  <>
                    <div className="space-y-2">
                      <label
                        htmlFor="update-seat-type-select"
                        className="text-sm font-medium flex items-center gap-2"
                      >
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        New Seat Type
                      </label>
                      <select
                        id="update-seat-type-select"
                        value={selectedSeatType}
                        onChange={(e) =>
                          setSelectedSeatType(parseInt(e.target.value))
                        }
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background/50 text-foreground glass-effect focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                        aria-label="Select new seat type for existing seats"
                      >
                        {seatTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.seat_type_name} -{" "}
                            {type.seat_type_price.toLocaleString()} VND
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAllExisting}
                        disabled={
                          seats.filter((seat) => !seat.is_deleted).length === 0
                        }
                        className="flex-1 glass-effect border border-border/50 hover:border-purple-500/50 hover:text-purple-400 transition-all duration-300"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Select All
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClearExistingSelection}
                        disabled={selectedExistingSeats.length === 0}
                        className="flex-1 glass-effect border border-border/50 hover:border-gray-500/50 hover:text-gray-400 transition-all duration-300"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Deselect All
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={handleBulkUpdateExisting}
                        disabled={loading || selectedExistingSeats.length === 0}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25 transition-all duration-300 hover:scale-105"
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <Spinner />
                            <span>Updating...</span>
                          </div>
                        ) : (
                          <>
                            <Save className="h-4 w-4 mr-2" />
                            Update {selectedExistingSeats.length} Seat
                            {selectedExistingSeats.length !== 1 ? "s" : ""}
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Seat Layout */}
          {/* <Card className="glass-effect border border-primary/20 backdrop-blur-xl"> */}
          <CardContent>
            {/* Enhanced Screen indicator with better contrast */}
            <div className="mb-8">
              <div className="w-full h-12 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 rounded-xl flex items-center justify-center shadow-2xl shadow-slate-900/50 border border-slate-500/40 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5 text-slate-200" />
                  <span className="text-lg font-bold text-white tracking-wider drop-shadow-sm">
                    SCREEN
                  </span>
                  <Monitor className="h-5 w-5 text-slate-200" />
                </div>
              </div>
              <div className="mt-2 text-center">
                <Badge
                  variant="outline"
                  className="bg-background/50 border-border/50 text-foreground"
                >
                  Front of Cinema
                </Badge>
              </div>
            </div>

            {/* Enhanced Seat Grid */}
            <div className="flex justify-center">
              <div
                className="inline-block border-2 border-border/40 rounded-xl p-6 bg-gradient-to-br from-background/90 to-background/70 backdrop-blur-md shadow-2xl select-none"
                onMouseLeave={
                  interactionMode === "create" ? handleMouseUp : undefined
                }
                style={{
                  userSelect: "none",
                  WebkitUserSelect: "none",
                  MozUserSelect: "none",
                  msUserSelect: "none",
                }}
              >
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${layoutCols}, 1fr)`,
                  }}
                >
                  {seatLayout.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        data-seat={cell.id}
                        className={getCellStyle(cell, rowIndex, colIndex)}
                        onMouseDown={(e) =>
                          interactionMode === "create" &&
                          handleMouseDown(rowIndex, colIndex, e)
                        }
                        onMouseMove={(e) => {
                          if (interactionMode === "create") {
                            handleMouseMove(rowIndex, colIndex, e);
                          }
                          // No drag functionality for delete/update modes
                        }}
                        onMouseUp={
                          interactionMode === "create"
                            ? handleMouseUp
                            : undefined
                        }
                        onClick={() =>
                          interactionMode === "create" &&
                          handleCellClick(rowIndex, colIndex)
                        }
                        title={
                          cell.type === "seat"
                            ? cell.isCoupleSeat
                              ? `${cell.id} - Couple Seat (${cell.seatType?.seat_type_name}) - Partner: ${cell.couplePartner}`
                              : `${cell.id} (${cell.seatType?.seat_type_name})`
                            : `${cell.id} - Empty`
                        }
                        style={{ userSelect: "none" }}
                      >
                        {cell.type === "seat" && (
                          <>
                            <span
                              className={`text-[10px] font-bold z-10 relative ${
                                cell.exists &&
                                cell.databaseId &&
                                seats.find((s) => s.id === cell.databaseId)
                                  ?.is_deleted
                                  ? "text-gray-600"
                                  : ""
                              }`}
                            >
                              {cell.isCoupleSeat ? "♥" : cell.id}
                            </span>
                            {cell.exists && cell.databaseId && (
                              <div
                                className={`absolute inset-0 rounded-sm border-2 transition-all duration-150 cursor-pointer ${
                                  seats.find((s) => s.id === cell.databaseId)
                                    ?.is_deleted
                                    ? // Deleted seat styling
                                      selectedExistingSeats.includes(
                                        cell.databaseId
                                      )
                                      ? interactionMode === "delete"
                                        ? "border-gray-500 bg-gray-500/40 shadow-lg shadow-gray-500/30"
                                        : interactionMode === "update"
                                        ? "border-gray-500 bg-gray-500/40 shadow-lg shadow-gray-500/30"
                                        : "border-transparent"
                                      : "border-transparent hover:border-gray-400/50 bg-gray-400/10"
                                    : // Active seat styling
                                    selectedExistingSeats.includes(
                                        cell.databaseId
                                      )
                                    ? interactionMode === "delete"
                                      ? "border-red-500 bg-red-500/40 shadow-lg shadow-red-500/30"
                                      : interactionMode === "update"
                                      ? "border-purple-500 bg-purple-500/40 shadow-lg shadow-purple-500/30"
                                      : "border-transparent"
                                    : "border-transparent hover:border-gray-400/50"
                                }`}
                                onClick={(e) => {
                                  if (
                                    cell.databaseId &&
                                    (interactionMode === "delete" ||
                                      interactionMode === "update")
                                  ) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleExistingSeatSelection(
                                      cell.databaseId
                                    );
                                  }
                                }}
                                style={{
                                  pointerEvents:
                                    interactionMode === "delete" ||
                                    interactionMode === "update"
                                      ? "auto"
                                      : "none",
                                }}
                                title={
                                  seats.find((s) => s.id === cell.databaseId)
                                    ?.is_deleted
                                    ? interactionMode === "delete"
                                      ? selectedExistingSeats.includes(
                                          cell.databaseId
                                        )
                                        ? `Selected deleted seat for deletion - ${cell.id}`
                                        : `Click to select deleted seat - ${cell.id} (Already Deleted)`
                                      : interactionMode === "update"
                                      ? selectedExistingSeats.includes(
                                          cell.databaseId
                                        )
                                        ? `Selected deleted seat for restore - ${cell.id}`
                                        : `Click to select deleted seat for restore - ${cell.id} (Deleted)`
                                      : `Deleted seat - ${cell.id}`
                                    : interactionMode === "delete"
                                    ? selectedExistingSeats.includes(
                                        cell.databaseId
                                      )
                                      ? `Selected for deletion - ${cell.id}`
                                      : `Click to select for deletion - ${cell.id}`
                                    : interactionMode === "update"
                                    ? selectedExistingSeats.includes(
                                        cell.databaseId
                                      )
                                      ? `Selected for update - ${cell.id}`
                                      : `Click to select for update - ${cell.id}`
                                    : `${cell.id}`
                                }
                              >
                                {/* Checkbox indicator */}
                                {(interactionMode === "delete" ||
                                  interactionMode === "update") && (
                                  <div className="absolute -top-1 -right-1 z-10 pointer-events-none">
                                    <div
                                      className={`w-4 h-4 rounded border-2 flex items-center justify-center shadow-sm ${
                                        selectedExistingSeats.includes(
                                          cell.databaseId
                                        )
                                          ? seats.find(
                                              (s) => s.id === cell.databaseId
                                            )?.is_deleted
                                            ? "bg-gray-500 border-gray-500"
                                            : interactionMode === "delete"
                                            ? "bg-red-500 border-red-500"
                                            : "bg-purple-500 border-purple-500"
                                          : seats.find(
                                              (s) => s.id === cell.databaseId
                                            )?.is_deleted
                                          ? "bg-gray-100 border-gray-400"
                                          : "bg-white/90 border-gray-400"
                                      }`}
                                    >
                                      {selectedExistingSeats.includes(
                                        cell.databaseId
                                      ) && (
                                        <div className="w-2 h-2 bg-white rounded-sm" />
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Deleted seat indicator */}
                                {cell.exists &&
                                  cell.databaseId &&
                                  seats.find((s) => s.id === cell.databaseId)
                                    ?.is_deleted && (
                                    <div className="absolute -top-1 -left-1 z-10 pointer-events-none">
                                      <div className="w-2 h-2 bg-gray-500 rounded-full opacity-70"></div>
                                    </div>
                                  )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Enhanced Row labels */}
            <div className="mt-6 text-center space-y-2">
              <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                <Badge variant="outline" className="bg-background/50">
                  Rows: A-{String.fromCharCode(64 + layoutRows)}
                </Badge>
                <Badge variant="outline" className="bg-background/50">
                  Columns: 1-{layoutCols}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Hover over seats to see details • Click to select/deselect •
                Drag to select multiple
              </p>
              <p className="text-xs text-amber-400 mt-1">
                💡 For Couple Seats: Select 2 adjacent horizontal seats or drag
                to create pairs
              </p>
              <p className="text-xs text-gray-400 mt-1">
                🗑️ Deleted seats appear in gray with reduced opacity and a small
                dot indicator • They can be restored in Update mode or managed
                in Delete/Restore mode
              </p>
            </div>
          </CardContent>
          {/* </Card> */}

          {/* Enhanced Summary */}
          {selectedSeats.length > 0 && (
            <Card className="glass-effect border border-green-500/30 backdrop-blur-xl shadow-xl shadow-green-500/10 animate-slide-up">
              <CardHeader className="pb-3 bg-gradient-to-r from-green-500/10 via-transparent to-green-500/10">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-green-500/20">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                  </div>
                  Creation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                  <div className="text-center">
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 mb-2">
                      <p className="text-2xl font-bold text-green-400">
                        {selectedSeats.length}
                      </p>
                    </div>
                    <p className="font-medium text-muted-foreground">
                      Total New Seats
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-2">
                      <p className="text-2xl font-bold text-blue-400">
                        {existingSeatsCount + selectedSeats.length}
                      </p>
                    </div>
                    <p className="font-medium text-muted-foreground">
                      Room Capacity
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">Seat Types:</p>
                    <div className="space-y-1">
                      {seatTypes.map((type) => {
                        const count = selectedSeats.filter(
                          (s) => s.type === type.id
                        ).length;
                        return (
                          count > 0 && (
                            <div
                              key={type.id}
                              className="flex items-center gap-2"
                            >
                              <div
                                className={`w-3 h-3 rounded ${getSeatTypeColor(
                                  type
                                )}`}
                              />
                              <span className="text-xs">
                                {type.seat_type_name}: {count}
                              </span>
                            </div>
                          )
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium mb-2">Selected Positions:</p>
                    <div className="max-h-20 overflow-y-auto">
                      <p className="text-xs text-muted-foreground">
                        {selectedSeats
                          .map((s) => `${s.row}${s.col}`)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showBulkDeleteModal}
        onClose={() => setShowBulkDeleteModal(false)}
        onConfirm={handleBulkDeleteExisting}
        title=" Delete Existing Seats"
        message={`This will  delete ${
          selectedExistingSeats.length
        } selected seat${
          selectedExistingSeats.length !== 1 ? "s" : ""
        } and they can be restored later. They will be hidden but can be restored later. Please make sure this is what you want to do.`}
        confirmText=" Delete Seats"
        cancelText="Cancel"
        variant="danger"
        loading={loading}
        icon="delete"
      />

      {/* Bulk Restore Confirmation Modal */}
      <ConfirmationModal
        isOpen={showBulkRestoreModal}
        onClose={() => setShowBulkRestoreModal(false)}
        onConfirm={handleBulkRestoreExisting}
        title="Restore  Deleted Seats"
        message={`This will restore ${
          selectedExistingSeats.length
        }  deleted seat${
          selectedExistingSeats.length !== 1 ? "s" : ""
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
