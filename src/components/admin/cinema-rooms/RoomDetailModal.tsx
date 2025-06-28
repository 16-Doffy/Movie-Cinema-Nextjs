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
} from "lucide-react";
import {
  CinemaRoom,
  Seat,
  SeatType,
  seatsApi,
  CreateSeatDto,
  seatTypesApi,
} from "@/api/modules/cinema-rooms";

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: CinemaRoom | null;
  onUpdate?: () => void;
}

interface SeatLayoutCell {
  id: string;
  row: string;
  column: string;
  type: "seat" | "aisle" | "empty";
  seatType?: SeatType;
  exists?: boolean;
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
  const [mode, setMode] = useState<"select" | "drag">("drag");
  const [seatTypes, setSeatTypes] = useState<SeatType[]>([]);
  const [seatTypesLoading, setSeatTypesLoading] = useState(true);
  const [seatTypesError, setSeatTypesError] = useState<string | null>(null);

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
            const existingSeat = roomSeats?.find((seat) => seat.id === cell.id);
            if (existingSeat && !existingSeat.is_deleted) {
              return {
                ...cell,
                type: "seat" as const,
                exists: true,
                seatType: existingSeat.seatType,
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

  // Fetch seat types on open
  useEffect(() => {
    if (isOpen) {
      setSeatTypesLoading(true);
      seatTypesApi
        .getAll()
        .then((types) => {
          setSeatTypes(types);
          setSeatTypesLoading(false);
          setSeatTypesError(null);
        })
        .catch((err) => {
          setSeatTypesError("Failed to load seat types");
          setSeatTypesLoading(false);
        });
    }
  }, [isOpen]);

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
    if (mode === "drag") {
      setIsDragging(true);
      dragStartRef.current = { row, col };
      setDragArea({ startRow: row, startCol: col, endRow: row, endCol: col });
    }
  };

  const handleMouseMove = (row: number, col: number) => {
    if (isDragging && dragStartRef.current && mode === "drag") {
      setDragArea({
        startRow: Math.min(dragStartRef.current.row, row),
        startCol: Math.min(dragStartRef.current.col, col),
        endRow: Math.max(dragStartRef.current.row, row),
        endCol: Math.max(dragStartRef.current.col, col),
      });
    }
  };

  const handleMouseUp = () => {
    if (mode === "drag" && isDragging && dragArea) {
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
    }
    setIsDragging(false);
    setDragArea(null);
    dragStartRef.current = null;
  };

  // Handle individual cell click
  const handleCellClick = (row: number, col: number) => {
    if (mode === "select") {
      setSeatLayout((prev) => {
        const newLayout = [...prev];
        const cell = newLayout[row][col];

        if (cell.exists) return prev; // Can't modify existing seats

        if (cell.type === "seat") {
          // Remove seat
          newLayout[row][col] = { ...cell, type: "empty", seatType: undefined };
        } else {
          // Add seat
          newLayout[row][col] = {
            ...cell,
            type: "seat",
            seatType: seatTypes.find((st) => st.id === selectedSeatType),
          };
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

  // Create seats using individual API calls
  const handleCreateSeats = async () => {
    if (!room) return;

    const selectedSeats = getSelectedSeats();
    if (selectedSeats.length === 0) {
      setError("No new seats selected");
      return;
    }

    try {
      setLoading(true);

      // Create each seat individually
      const createPromises = selectedSeats.map(async (seat) => {
        const seatData = {
          id: `${seat.row}${seat.col}`,
          seat_row: seat.row,
          seat_column: seat.col,
          seat_type_id: String(seat.type),
          cinema_room_id: room.id.toString(),
        };

        try {
          return await seatsApi.create(seatData);
        } catch (err) {
          console.error(`Failed to create seat ${seat.row}${seat.col}:`, err);
          throw new Error(`Failed to create seat ${seat.row}${seat.col}`);
        }
      });

      // Wait for all seats to be created
      const results = await Promise.allSettled(createPromises);

      // Check for any failures
      const failures = results.filter((result) => result.status === "rejected");
      if (failures.length > 0) {
        const successCount = results.length - failures.length;
        setError(
          `Created ${successCount}/${selectedSeats.length} seats. Some seats may already exist or failed to create.`
        );
      }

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
  const handleDeleteSeat = async (seatId: string) => {
    try {
      setLoading(true);
      await seatsApi.softDelete(seatId);
      await loadSeats();
      onUpdate?.();
    } catch (err) {
      setError("Failed to delete seat");
      console.error("Error deleting seat:", err);
    } finally {
      setLoading(false);
    }
  };

  // Get cell styling
  const getCellStyle = (
    cell: SeatLayoutCell,
    rowIndex: number,
    colIndex: number
  ) => {
    let baseStyle =
      "w-8 h-8 border border-border/30 flex items-center justify-center text-xs font-medium cursor-pointer transition-all relative ";

    // Check if in drag area
    const inDragArea =
      dragArea &&
      rowIndex >= dragArea.startRow &&
      rowIndex <= dragArea.endRow &&
      colIndex >= dragArea.startCol &&
      colIndex <= dragArea.endCol;

    if (cell.type === "seat") {
      if (cell.exists) {
        // Existing seat
        const typeColors = {
          1: "bg-blue-500 text-white border-blue-600", // Standard
          2: "bg-purple-500 text-white border-purple-600", // VIP
          3: "bg-amber-500 text-white border-amber-600", // Premium
        };
        baseStyle +=
          typeColors[cell.seatType?.id as keyof typeof typeColors] ||
          "bg-gray-500 text-white";
      } else {
        // New seat to be created
        const typeColors = {
          1: "bg-blue-300 text-blue-800 border-blue-400", // Standard
          2: "bg-purple-300 text-purple-800 border-purple-400", // VIP
          3: "bg-amber-300 text-amber-800 border-amber-400", // Premium
        };
        baseStyle +=
          typeColors[cell.seatType?.id as keyof typeof typeColors] ||
          "bg-gray-300 text-gray-800";
      }
    } else {
      // Empty cell
      baseStyle += "bg-gray-50 hover:bg-gray-100 border-gray-200";
    }

    if (inDragArea && mode === "drag" && !cell.exists) {
      baseStyle += " ring-2 ring-primary ring-opacity-50 bg-primary/10";
    }

    return baseStyle;
  };

  const getSeatTypeColor = (seatType: SeatType) => {
    const colors = {
      1: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      2: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      3: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    };
    return (
      colors[seatType.id as keyof typeof colors] ||
      "bg-gray-500/20 text-gray-300 border-gray-500/30"
    );
  };

  if (!isOpen || !room) return null;

  if (seatTypesLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto relative overflow-hidden">
          <CardHeader>
            <CardTitle>Loading seat types...</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-8">
            <Spinner />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (seatTypesError) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto relative overflow-hidden">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-8">
            <AlertCircle className="h-6 w-6 text-red-500 mr-2" />
            <span className="text-red-500">{seatTypesError}</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedSeats = getSelectedSeats();
  const existingSeatsCount = seats.filter((s) => !s.is_deleted).length;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-red-600/10 via-rose-600/10 to-red-600/10 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-600/20">
                <Building2 className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <CardTitle className="text-2xl">
                  {room.cinema_room_name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Room ID: {room.id} • Seat Management & Layout Designer
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={loading}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Stats & Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            {/* Stats */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Armchair className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-lg font-bold">{existingSeatsCount}</p>
                    <p className="text-xs text-muted-foreground">
                      Existing Seats
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Grid3X3 className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="text-lg font-bold">{selectedSeats.length}</p>
                    <p className="text-xs text-muted-foreground">New Seats</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-purple-500" />
                  <div>
                    <p className="text-lg font-bold">
                      {existingSeatsCount + selectedSeats.length}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Total Capacity
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="text-lg font-bold">
                      {layoutRows}×{layoutCols}
                    </p>
                    <p className="text-xs text-muted-foreground">Grid Size</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Layout Controls */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Layout Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Rows
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="26"
                      value={layoutRows}
                      onChange={(e) =>
                        setLayoutRows(parseInt(e.target.value) || 8)
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Columns
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="50"
                      value={layoutCols}
                      onChange={(e) =>
                        setLayoutCols(parseInt(e.target.value) || 12)
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={mode === "drag" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMode("drag")}
                    className="flex-1"
                  >
                    <Move className="h-4 w-4 mr-2" />
                    Drag Mode
                  </Button>
                  <Button
                    variant={mode === "select" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMode("select")}
                    className="flex-1"
                  >
                    <MousePointer className="h-4 w-4 mr-2" />
                    Click Mode
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Seat Type Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Seat Type & Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Seat Type
                  </label>
                  <select
                    value={selectedSeatType}
                    onChange={(e) =>
                      setSelectedSeatType(parseInt(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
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
                    className="flex-1"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                  <Button
                    onClick={handleCreateSeats}
                    disabled={loading || selectedSeats.length === 0}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {loading ? (
                      <Spinner />
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Create {selectedSeats.length} Seat
                        {selectedSeats.length !== 1 ? "s" : ""}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Legend */}
          <div className="mb-4">
            <h3 className="text-sm font-medium mb-2">Legend:</h3>
            <div className="flex flex-wrap gap-4 text-xs">
              {seatTypes.map((type) => (
                <div key={type.id} className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 rounded border ${getSeatTypeColor(
                      type
                    )}`}
                  />
                  <span>{type.seat_type_name} (existing)</span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border bg-blue-300 border-blue-400" />
                <span>New seat (to be created)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded border bg-gray-50 border-gray-200" />
                <span>Empty position</span>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Instructions:</strong>{" "}
              {mode === "drag"
                ? "Click and drag to select multiple seat positions, then click 'Create Seats' to create only the selected seats."
                : "Click individual cells to add/remove specific seat positions."}{" "}
              Only selected positions will be created as seats.
            </p>
          </div>

          {/* Seat Layout */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                Cinema Screen Layout
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Screen indicator */}
              <div className="mb-6">
                <div className="w-full h-8 bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    SCREEN
                  </span>
                </div>
              </div>

              {/* Seat Grid */}
              <div
                ref={canvasRef}
                className="inline-block border border-border rounded-lg p-4 bg-gray-50 mx-auto"
                onMouseLeave={handleMouseUp}
              >
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${layoutCols}, 1fr)` }}
                >
                  {seatLayout.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={getCellStyle(cell, rowIndex, colIndex)}
                        onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                        onMouseMove={() => handleMouseMove(rowIndex, colIndex)}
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
                            <span className="text-[10px] font-bold">
                              {cell.id}
                            </span>
                            {cell.exists && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSeat(cell.id);
                                }}
                                className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                                title="Delete seat"
                              >
                                <Trash2 className="h-2 w-2" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Row labels */}
              <div className="mt-4 text-center">
                <p className="text-xs text-muted-foreground">
                  Rows: A-{String.fromCharCode(64 + layoutRows)} • Columns: 1-
                  {layoutCols}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          {selectedSeats.length > 0 && (
            <Card className="mt-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Creation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Total New Seats:</p>
                    <p className="text-lg font-bold text-green-600">
                      {selectedSeats.length}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Seat Types:</p>
                    <div className="space-y-1">
                      {seatTypes.map((type) => {
                        const count = selectedSeats.filter(
                          (s) => s.type === type.id
                        ).length;
                        return (
                          count > 0 && (
                            <p key={type.id} className="text-xs">
                              {type.seat_type_name}: {count}
                            </p>
                          )
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium">Selected Positions:</p>
                    <p className="text-sm">
                      {selectedSeats.map((s) => `${s.row}${s.col}`).join(", ")}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Room Capacity:</p>
                    <p className="text-lg font-bold text-blue-600">
                      {existingSeatsCount + selectedSeats.length}
                    </p>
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
