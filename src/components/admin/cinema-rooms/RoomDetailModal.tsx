"use client";

import { useState, useEffect, useRef } from "react";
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
  MousePointer,
  Move,
  Maximize2,
  Minimize2,
  Palette,
} from "lucide-react";
import {
  CinemaRoom,
  Seat,
  SeatType,
  seatsApi,
} from "@/api/modules/cinema-rooms";

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: CinemaRoom | null;
  onUpdate?: () => void;
  seatTypes: SeatType[];
  seatTypesError?: string | null;
}

interface SeatLayoutCell {
  id: string;
  row: string;
  column: string;
  type: "seat" | "aisle" | "empty";
  seatType?: SeatType;
  exists?: boolean;
  databaseId?: string; // Database ID for existing seats
}

interface DragArea {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export default function RoomDetailModal({
  isOpen,
  onClose,
  room,
  onUpdate,
  seatTypes,
  seatTypesError,
}: RoomDetailModalProps) {
  // State management
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [layoutRows, setLayoutRows] = useState(8);
  const [layoutCols, setLayoutCols] = useState(12);
  const [seatLayout, setSeatLayout] = useState<SeatLayoutCell[][]>([]);
  const [selectedSeatType, setSelectedSeatType] = useState(1);
  const [dragArea, setDragArea] = useState<DragArea | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Canvas refs for drawing
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ row: number; col: number } | null>(null);

  // Initialize layout
  const initializeLayout = () => {
    const layout: SeatLayoutCell[][] = [];
    for (let row = 0; row < layoutRows; row++) {
      const rowCells: SeatLayoutCell[] = [];
      for (let col = 0; col < layoutCols; col++) {
        const rowChar = String.fromCharCode(65 + row);
        const colNum = col + 1;
        rowCells.push({
          id: `${rowChar}${colNum}`,
          row: rowChar,
          column: colNum.toString(),
          type: "empty",
        });
      }
      layout.push(rowCells);
    }
    setSeatLayout(layout);
  };

  // Load existing seats for the room
  const loadSeats = async () => {
    if (!room) return;

    try {
      setLoading(true);
      const roomSeats = await seatsApi.getByRoom(room.id.toString());
      setSeats(roomSeats || []);

      // Mark existing seats in layout
      setSeatLayout((prevLayout) => {
        const newLayout = prevLayout.map((row) =>
          row.map((cell) => {
            // Match seats by position (seat_row + seat_column) instead of database ID
            const existingSeat = roomSeats?.find((seat) => {
              const seatPosition = `${seat.seat_row}${seat.seat_column}`;
              return seatPosition === cell.id && !seat.is_deleted;
            });
            
            if (existingSeat) {
              return {
                ...cell,
                type: "seat" as const,
                exists: true,
                seatType: existingSeat.seatType,
                // Store the database ID for deletion operations
                databaseId: existingSeat.id,
              };
            }
            return { ...cell, exists: false };
          })
        );
        return newLayout;
      });
    } catch (err) {
      setError("Failed to load seats");
      console.error("Error loading seats:", err);
    } finally {
      setLoading(false);
    }
  };

  // Initialize when modal opens
  useEffect(() => {
    if (isOpen && room) {
      initializeLayout();
      loadSeats();
      setError(null);
    }
  }, [isOpen, room, layoutRows, layoutCols]);

  // Handle mouse events for dragging
  const handleMouseDown = (row: number, col: number) => {
    setIsDragging(true);
    dragStartRef.current = { row, col };
    setDragArea({ startRow: row, startCol: col, endRow: row, endCol: col });
  };

  const handleMouseMove = (row: number, col: number) => {
    if (isDragging && dragStartRef.current) {
      setDragArea({
        startRow: Math.min(dragStartRef.current.row, row),
        startCol: Math.min(dragStartRef.current.col, col),
        endRow: Math.max(dragStartRef.current.row, row),
        endCol: Math.max(dragStartRef.current.col, col),
      });
    }
  };

  const handleMouseUp = () => {
    if (isDragging && dragArea) {
      // Apply selection to layout
      setSeatLayout((prev) => {
        const newLayout = [...prev];
        for (let r = dragArea.startRow; r <= dragArea.endRow; r++) {
          for (let c = dragArea.startCol; c <= dragArea.endCol; c++) {
            if (newLayout[r] && newLayout[r][c] && !newLayout[r][c].exists) {
              newLayout[r][c] = {
                ...newLayout[r][c],
                type: "seat",
                seatType: seatTypes.find((st) => st.id === selectedSeatType),
              };
            }
          }
        }
        return newLayout;
      });
      setIsDragging(false);
      setDragArea(null);
      dragStartRef.current = null;
    }
  };

  const handleCellClick = (row: number, col: number) => {
    // Single click to toggle seat (only when not dragging)
    if (!isDragging) {
      setSeatLayout((prev) => {
        const newLayout = [...prev];
        const cell = newLayout[row][col];
        if (!cell.exists) {
          if (cell.type === "seat") {
            newLayout[row][col] = {
              ...cell,
              type: "empty",
              seatType: undefined,
            };
          } else {
            newLayout[row][col] = {
              ...cell,
              type: "seat",
              seatType: seatTypes.find((st) => st.id === selectedSeatType),
            };
          }
        }
        return newLayout;
      });
    }
  };

  // Clear layout
  const clearLayout = () => {
    setSeatLayout((prev) =>
      prev.map((row) =>
        row.map((cell) => ({
          ...cell,
          type: cell.exists ? "seat" : "empty",
          seatType: cell.exists ? cell.seatType : undefined,
        }))
      )
    );
  };

  // Get selected seats for bulk creation
  const getSelectedSeats = () => {
    const selectedSeats: { row: string; col: string; type: number }[] = [];
    seatLayout.forEach((row) => {
      row.forEach((cell) => {
        if (cell.type === "seat" && !cell.exists && cell.seatType) {
          selectedSeats.push({
            row: cell.row,
            col: cell.column,
            type: cell.seatType.id,
          });
        }
      });
    });
    return selectedSeats;
  };

  // Create seats using bulk API
  const handleCreateSeats = async () => {
    if (!room || getSelectedSeats().length === 0) return;

    try {
      setLoading(true);

      const selectedSeats = getSelectedSeats();

      // Group seats by type to create sections
      const seatsByType = selectedSeats.reduce((acc, seat) => {
        if (!acc[seat.type]) {
          acc[seat.type] = [];
        }
        acc[seat.type].push(`${seat.row}${seat.col}`);
        return acc;
      }, {} as Record<number, string[]>);

      // Convert to sections format for bulk API
      const sections = Object.entries(seatsByType).map(([typeId, seatIds]) => ({
        seat_type_id: parseInt(typeId),
        seat_ids: seatIds,
      }));

      // Use bulk create API with proper structure
      const bulkData = {
        seat_column: layoutCols,
        sections: sections,
        cinema_room_id: room.id.toString(),
      };

      await seatsApi.createBulk(bulkData);
      await loadSeats(); // Reload to show created seats
      onUpdate?.(); // Notify parent to update
      setError(null);
    } catch (err) {
      setError("Failed to create seats");
      console.error("Error creating seats:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete seat
  const handleDeleteSeat = async (databaseId: string) => {
    try {
      setLoading(true);
      await seatsApi.softDelete(databaseId);
      await loadSeats();
      onUpdate?.();
    } catch (err) {
      setError("Failed to delete seat");
      console.error("Error deleting seat:", err);
    } finally {
      setLoading(false);
    }
  };

  // Get cell styling with enhanced animations
  const getCellStyle = (
    cell: SeatLayoutCell,
    rowIndex: number,
    colIndex: number
  ) => {
    let baseStyle =
      "w-8 h-8 border border-border/30 flex items-center justify-center text-xs font-medium cursor-pointer transition-all duration-300 relative hover:scale-110 ";

    // Check if in drag area
    const inDragArea =
      dragArea &&
      rowIndex >= dragArea.startRow &&
      rowIndex <= dragArea.endRow &&
      colIndex >= dragArea.startCol &&
      colIndex <= dragArea.endCol;

    if (cell.type === "seat") {
      if (cell.exists) {
        // Existing seat with enhanced gradients
        const typeColors = {
          1: "bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/30", // Standard
          2: "bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-600 shadow-lg shadow-purple-500/30", // VIP
          3: "bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-600 shadow-lg shadow-amber-500/30", // Premium
        };
        baseStyle +=
          typeColors[cell.seatType?.id as keyof typeof typeColors] ||
          "bg-gradient-to-br from-gray-500 to-gray-600 text-white shadow-lg";
      } else {
        // New seat to be created with softer gradients
        const typeColors = {
          1: "bg-gradient-to-br from-blue-300 to-blue-400 text-blue-800 border-blue-400 hover:from-blue-400 hover:to-blue-500", // Standard
          2: "bg-gradient-to-br from-purple-300 to-purple-400 text-purple-800 border-purple-400 hover:from-purple-400 hover:to-purple-500", // VIP
          3: "bg-gradient-to-br from-amber-300 to-amber-400 text-amber-800 border-amber-400 hover:from-amber-400 hover:to-amber-500", // Premium
        };
        baseStyle +=
          typeColors[cell.seatType?.id as keyof typeof typeColors] ||
          "bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800";
      }
    } else {
      // Empty cell with glass effect
      baseStyle +=
        "bg-gray-50/80 hover:bg-gray-100/80 border-gray-200 backdrop-blur-sm";
    }

    if (inDragArea && isDragging && !cell.exists) {
      baseStyle +=
        " ring-2 ring-primary ring-opacity-50 bg-primary/20 animate-pulse";
    }

    return baseStyle;
  };

  const getSeatTypeColor = (seatType: SeatType) => {
    const colors = {
      1: "bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/30",
      2: "bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-300 border-purple-500/30",
      3: "bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 border-amber-500/30",
    };
    return (
      colors[seatType.id as keyof typeof colors] ||
      "bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border-gray-500/30"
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
              <Button onClick={onClose} variant="outline" aria-label="Close modal" className="mt-2">
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedSeats = getSelectedSeats();
  const existingSeatsCount = seats.filter((s) => !s.is_deleted).length;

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
        } overflow-hidden glass-effect border border-primary/20 shadow-2xl shadow-primary/5 backdrop-blur-xl animate-scale-in transition-all duration-500`}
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
        </CardHeader>

        <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] space-y-6">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                      Existing Seats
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
                      {existingSeatsCount + selectedSeats.length}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Total Capacity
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
                      className="block text-sm font-medium flex items-center gap-2"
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
                      className="block text-sm font-medium flex items-center gap-2"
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

                <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <Move className="h-4 w-4 text-primary" />
                  <span className="text-sm text-muted-foreground">
                    Drag to select multiple seats • Click to toggle individual
                    seats
                  </span>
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
                  Seat Type & Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="seat-type-select"
                    className="block text-sm font-medium flex items-center gap-2"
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
                    <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" />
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
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Seat Layout */}
          <Card className="glass-effect border border-primary/20 backdrop-blur-xl">
            <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/20">
                  <Monitor className="h-5 w-5 text-primary" />
                </div>
                Cinema Screen Layout
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Enhanced Screen indicator */}
              <div className="mb-8">
                <div className="w-full h-12 bg-gradient-to-r from-gray-800 via-gray-600 to-gray-800 rounded-xl flex items-center justify-center shadow-2xl shadow-gray-900/50 border border-gray-500/30">
                  <div className="flex items-center gap-3">
                    <Monitor className="h-5 w-5 text-gray-300" />
                    <span className="text-lg font-bold text-gray-200 tracking-wider">
                      SCREEN
                    </span>
                    <Monitor className="h-5 w-5 text-gray-300" />
                  </div>
                </div>
                <div className="mt-2 text-center">
                  <Badge variant="outline" className="bg-background/50">
                    Front of Cinema
                  </Badge>
                </div>
              </div>

              {/* Enhanced Seat Grid */}
              <div className="flex justify-center">
                <div
                  ref={canvasRef}
                  className="inline-block border-2 border-border/30 rounded-xl p-6 bg-gradient-to-br from-background/80 to-background/60 backdrop-blur-sm shadow-2xl"
                  onMouseLeave={handleMouseUp}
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
                          className={getCellStyle(cell, rowIndex, colIndex)}
                          onMouseDown={() =>
                            handleMouseDown(rowIndex, colIndex)
                          }
                          onMouseMove={() =>
                            handleMouseMove(rowIndex, colIndex)
                          }
                          onMouseUp={handleMouseUp}
                          onClick={() => handleCellClick(rowIndex, colIndex)}
                          title={
                            cell.type === "seat"
                              ? `${cell.id} (${cell.seatType?.seat_type_name})`
                              : `${cell.id} - Empty`
                          }
                        >
                          {cell.type === "seat" && (
                            <>
                              <span className="text-[10px] font-bold z-10 relative">
                                {cell.id}
                              </span>
                              {cell.exists && cell.databaseId && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (cell.databaseId) {
                                      handleDeleteSeat(cell.databaseId);
                                    }
                                  }}
                                  className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-full flex items-center justify-center hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg z-20"
                                  aria-label={`Delete seat ${cell.id}`}
                                  title="Delete seat"
                                >
                                  <Trash2
                                    className="h-2 w-2"
                                    aria-hidden="true"
                                  />
                                </button>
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
              </div>
            </CardContent>
          </Card>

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
    </div>
  );
}
