import { useState, useEffect, useRef, useCallback } from "react";
import {
  CinemaRoom,
  Seat,
  SeatType,
  seatsApi,
} from "../../api/modules/cinema-rooms";

interface SeatLayoutCell {
  id: string;
  row: string;
  column: string;
  type: "seat" | "aisle" | "empty";
  seatType?: SeatType;
  exists?: boolean;
  databaseId?: string;
  isCoupleSeat?: boolean;
  couplePartner?: string;
  isDeleted?: boolean;
}

interface DragArea {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

interface UseSeatManagementProps {
  room: CinemaRoom | null;
  seatTypes: SeatType[];
  isOpen: boolean;
  onUpdate?: () => void;
}

interface CoupleSeatWarning {
  isOpen: boolean;
  selectedCount: number;
  onCorrect: () => void;
  onCancel: () => void;
}

export const useSeatManagement = ({
  room,
  seatTypes,
  isOpen,
  onUpdate,
}: UseSeatManagementProps) => {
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
  const [coupleSeatWarning, setCoupleSeatWarning] =
    useState<CoupleSeatWarning | null>(null);

  // Refs for drag functionality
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

  const loadSeats = useCallback(async () => {
    if (!room) return;

    try {
      setLoading(true);
      const roomSeats = await seatsApi.getByRoomId(room.id);
      setSeats(roomSeats || []);

      // Mark existing seats in layout and detect couple seats
      setSeatLayout((prevLayout) => {
        const newLayout = prevLayout.map((row) =>
          row.map((cell) => {
            const existingSeat = roomSeats?.find((seat) => {
              const seatPosition = `${seat.seat_row}${seat.seat_column}`;
              return seatPosition === cell.id;
            });

            if (existingSeat) {
              return {
                ...cell,
                type: "seat" as const,
                exists: true,
                seatType: existingSeat.seatType,
                databaseId: existingSeat.id,
                isDeleted: existingSeat.is_deleted,
              };
            }
            return { ...cell, exists: false };
          })
        );

        // Detect and mark couple seats (SeatType ID = 2)
        const coupleSeats =
          roomSeats?.filter(
            (seat) => seat.seatType?.id === 2
          ) || [];
        const processedCoupleSeats = new Set<string>();

        coupleSeats.forEach((seat) => {
          const seatPosition = `${seat.seat_row}${seat.seat_column}`;
          if (processedCoupleSeats.has(seatPosition)) return;

          // Find adjacent couple seat
          const seatRow = seat.seat_row.charCodeAt(0) - 65;
          const seatCol = parseInt(seat.seat_column) - 1;

          // Check left and right for partner
          const adjacentPositions = [
            { row: seatRow, col: seatCol - 1 },
            { row: seatRow, col: seatCol + 1 },
          ];

          for (const pos of adjacentPositions) {
            if (
              pos.col >= 0 &&
              pos.col < layoutCols &&
              newLayout[pos.row] &&
              newLayout[pos.row][pos.col]
            ) {
              const adjacentCell = newLayout[pos.row][pos.col];
              const adjacentSeat = roomSeats?.find(
                (s) =>
                  `${s.seat_row}${s.seat_column}` === adjacentCell.id &&
                  s.seatType?.id === 2
              );

              if (adjacentSeat) {
                if (
                  seatRow >= 0 &&
                  seatRow < newLayout.length &&
                  seatCol >= 0 &&
                  seatCol < layoutCols &&
                  newLayout[seatRow] &&
                  newLayout[seatRow][seatCol]
                ) {
                  newLayout[seatRow][seatCol] = {
                    ...newLayout[seatRow][seatCol],
                    isCoupleSeat: true,
                    couplePartner: adjacentCell.id,
                  };
                }

                newLayout[pos.row][pos.col] = {
                  ...newLayout[pos.row][pos.col],
                  isCoupleSeat: true,
                  couplePartner: seatPosition,
                };

                processedCoupleSeats.add(seatPosition);
                processedCoupleSeats.add(adjacentCell.id);
                break;
              }
            }
          }
        });

        return newLayout;
      });
    } catch (err) {
      setError("Failed to load seats");
      console.error("Error loading seats:", err);
    } finally {
      setLoading(false);
    }
  }, [room?.id, layoutRows, layoutCols]);
  useEffect(() => {
    if (isOpen && room) {
      const initializeData = async () => {
        initializeLayout();
        await loadSeats();
        setError(null);
      };

      initializeData();
    }
  }, [isOpen, room?.id, layoutRows, layoutCols]);

  const refreshSeatsData = useCallback(async () => {
    if (!room) return;

    try {
      setLoading(true);
      initializeLayout();
      await loadSeats();
      setError(null);
      onUpdate?.();
    } catch (err) {
      setError("Failed to refresh seat data");
      console.error("Error refreshing seats:", err);
    } finally {
      setLoading(false);
    }
  }, [room?.id, loadSeats, onUpdate]);

  const handleMouseDown = (
    row: number,
    col: number,
    event: React.MouseEvent
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(true);
    dragStartRef.current = { row, col };
    setDragArea({ startRow: row, startCol: col, endRow: row, endCol: col });
  };

  const handleMouseMove = (
    row: number,
    col: number,
    event: React.MouseEvent
  ) => {
    if (isDragging && dragStartRef.current) {
      // Prevent text selection during drag
      event.preventDefault();

      const newDragArea = {
        startRow: Math.min(dragStartRef.current.row, row),
        startCol: Math.min(dragStartRef.current.col, col),
        endRow: Math.max(dragStartRef.current.row, row),
        endCol: Math.max(dragStartRef.current.col, col),
      };

      // Only update if the drag area actually changed
      if (
        !dragArea ||
        dragArea.startRow !== newDragArea.startRow ||
        dragArea.startCol !== newDragArea.startCol ||
        dragArea.endRow !== newDragArea.endRow ||
        dragArea.endCol !== newDragArea.endCol
      ) {
        setDragArea(newDragArea);
      }
    }
  };

  const handleMouseUp = (event: React.MouseEvent) => {
    event.preventDefault();

    if (isDragging && dragArea) {
      const selectedSeatTypeObj = seatTypes.find(
        (st) => st.id === selectedSeatType
      );

      // Handle couple seat drag selection
      if (selectedSeatTypeObj?.id === 2) {
        handleCoupleSeatDrag(dragArea);

        // Check if we have invalid couple seats after drag
        setTimeout(() => {
          const currentSelectedSeats = getSelectedSeats();
          const coupleSeats = currentSelectedSeats.filter(
            (seat) => seat.type === 2
          );
          if (coupleSeats.length > 0 && coupleSeats.length % 2 !== 0) {
            console.log(
              "Setting couple seat warning modal after drag timeout, couple seats:",
              coupleSeats.length
            );
            setCoupleSeatWarning({
              isOpen: true,
              selectedCount: coupleSeats.length,
              onCorrect: () => {
                setCoupleSeatWarning(null);
                clearCoupleSeats();
              },
              onCancel: () => {
                setCoupleSeatWarning(null);
              },
            });
          }
        }, 100);
      } else {
        // Apply selection to layout immediately for non-couple seats
        setSeatLayout((prev) => {
          const newLayout = [...prev];

          for (let r = dragArea.startRow; r <= dragArea.endRow; r++) {
            for (let c = dragArea.startCol; c <= dragArea.endCol; c++) {
              if (newLayout[r] && newLayout[r][c] && !newLayout[r][c].exists) {
                newLayout[r][c] = {
                  ...newLayout[r][c],
                  type: "seat",
                  seatType: selectedSeatTypeObj,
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
    }
  };

  // Handle couple seat click - must select exactly 2 adjacent seats
  const handleCoupleSeatClick = (row: number, col: number) => {
    setSeatLayout((prev) => {
      const newLayout = [...prev];
      const cell = newLayout[row][col];

      if (cell.exists) return prev; // Can't modify existing seats

      // If clicking on an already selected couple seat, remove it
      if (cell.isCoupleSeat) {
        const partnerId = cell.couplePartner;
        if (partnerId) {
          const partnerCell = newLayout.flat().find((c) => c.id === partnerId);
          if (partnerCell) {
            const partnerRow = parseInt(partnerId.charAt(0)) - 65;
            const partnerCol = parseInt(partnerId.slice(1)) - 1;

            // Check bounds before accessing array
            if (
              partnerRow >= 0 &&
              partnerRow < newLayout.length &&
              partnerCol >= 0 &&
              partnerCol < layoutCols &&
              newLayout[partnerRow] &&
              newLayout[partnerRow][partnerCol]
            ) {
              newLayout[partnerRow][partnerCol] = {
                ...partnerCell,
                type: "empty",
                seatType: undefined,
                isCoupleSeat: false,
                couplePartner: undefined,
              };
            }
          }
        }
        newLayout[row][col] = {
          ...cell,
          type: "empty",
          seatType: undefined,
          isCoupleSeat: false,
          couplePartner: undefined,
        };
        return newLayout;
      }

      // If clicking on empty cell, try to create couple seat
      if (cell.type === "empty") {
        // Check for adjacent empty cells (horizontal only for couples)
        const adjacentPositions = [
          { row, col: col - 1 }, // Left
          { row, col: col + 1 }, // Right
        ];

        for (const pos of adjacentPositions) {
          if (
            pos.col >= 0 &&
            pos.col < layoutCols &&
            newLayout[pos.row] &&
            newLayout[pos.row][pos.col]
          ) {
            const adjacentCell = newLayout[pos.row][pos.col];
            if (adjacentCell.type === "empty" && !adjacentCell.exists) {
              // Create couple seat
              const coupleSeatType = seatTypes.find((st) => st.id === 2);
              newLayout[row][col] = {
                ...cell,
                type: "seat",
                seatType: coupleSeatType,
                isCoupleSeat: true,
                couplePartner: adjacentCell.id,
              };
              newLayout[pos.row][pos.col] = {
                ...adjacentCell,
                type: "seat",
                seatType: coupleSeatType,
                isCoupleSeat: true,
                couplePartner: cell.id,
              };
              return newLayout;
            }
          }
        }

        // Show modal warning if no adjacent empty seat found
        console.log("Setting couple seat warning modal for single click");
        setCoupleSeatWarning({
          isOpen: true,
          selectedCount: 1,
          onCorrect: () => {
            setCoupleSeatWarning(null);
            clearCoupleSeats();
          },
          onCancel: () => {
            setCoupleSeatWarning(null);
          },
        });
        return prev;
      }

      return prev;
    });
  };

  // Handle couple seat drag - create couples from valid 2-seat horizontal selections
  const handleCoupleSeatDrag = (dragArea: DragArea) => {
    setSeatLayout((prev) => {
      const newLayout = [...prev];
      const coupleSeatType = seatTypes.find((st) => st.id === 2);

      // Get all selected cells
      const selectedCells: { row: number; col: number; cell: SeatLayoutCell }[] = [];
      for (let r = dragArea.startRow; r <= dragArea.endRow; r++) {
        for (let c = dragArea.startCol; c <= dragArea.endCol; c++) {
          if (newLayout[r] && newLayout[r][c] && !newLayout[r][c].exists) {
            selectedCells.push({ row: r, col: c, cell: newLayout[r][c] });
          }
        }
      }

      // Group cells by row and create couples
      const rowGroups = selectedCells.reduce((groups, item) => {
        if (!groups[item.row]) groups[item.row] = [];
        groups[item.row].push(item);
        return groups;
      }, {} as Record<number, { row: number; col: number; cell: SeatLayoutCell }[]>);

      let coupleCount = 0;
      Object.values(rowGroups).forEach((rowCells) => {
        // Sort by column
        rowCells.sort((a, b) => a.col - b.col);

        // Create couples from pairs of adjacent cells
        for (let i = 0; i < rowCells.length - 1; i += 2) {
          const cell1 = rowCells[i];
          const cell2 = rowCells[i + 1];

          // Check if cells are adjacent
          if (cell2.col - cell1.col === 1) {
            newLayout[cell1.row][cell1.col] = {
              ...cell1.cell,
              type: "seat",
              seatType: coupleSeatType,
              isCoupleSeat: true,
              couplePartner: cell2.cell.id,
            };
            newLayout[cell2.row][cell2.col] = {
              ...cell2.cell,
              type: "seat",
              seatType: coupleSeatType,
              isCoupleSeat: true,
              couplePartner: cell1.cell.id,
            };
            coupleCount++;
          }
        }
      });

      if (coupleCount === 0) {
        // Show modal warning instead of just error
        const totalSelected = selectedCells.length;
        if (totalSelected > 0) {
          console.log(
            "Setting couple seat warning modal for drag, selected:",
            totalSelected
          );
          setCoupleSeatWarning({
            isOpen: true,
            selectedCount: totalSelected,
            onCorrect: () => {
              setCoupleSeatWarning(null);
              clearCoupleSeats();
            },
            onCancel: () => {
              setCoupleSeatWarning(null);
            },
          });
        }
      }

      return newLayout;
    });
  };

  const handleCellClick = (row: number, col: number) => {
    // Single click to toggle seat (only when not dragging)
    if (!isDragging) {
      const selectedSeatTypeObj = seatTypes.find(
        (st) => st.id === selectedSeatType
      );

      // Handle couple seat creation (SeatType ID = 2)
      if (selectedSeatTypeObj?.id === 2) {
        handleCoupleSeatClick(row, col);
        return;
      }

      setSeatLayout((prev) => {
        const newLayout = [...prev];
        const cell = newLayout[row][col];
        if (!cell.exists) {
          if (cell.type === "seat") {
            newLayout[row][col] = {
              ...cell,
              type: "empty",
              seatType: undefined,
              isCoupleSeat: false,
              couplePartner: undefined,
            };
          } else {
            newLayout[row][col] = {
              ...cell,
              type: "seat",
              seatType: selectedSeatTypeObj,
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
          isCoupleSeat: cell.exists ? cell.isCoupleSeat : false,
          couplePartner: cell.exists ? cell.couplePartner : undefined,
        }))
      )
    );
  };

  // Clear only couple seats (for modal correction)
  const clearCoupleSeats = () => {
    setSeatLayout((prev) =>
      prev.map((row) =>
        row.map((cell) => {
          // Clear all non-existing couple seats (SeatType ID = 2)
          if (!cell.exists && cell.seatType?.id === 2) {
            return {
              ...cell,
              type: "empty",
              seatType: undefined,
              isCoupleSeat: false,
              couplePartner: undefined,
            };
          }
          return cell;
        })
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

  // Create seats with optimized loading and couple seat validation
  const handleCreateSeats = async () => {
    if (!room || getSelectedSeats().length === 0) return;

    const selectedSeats = getSelectedSeats();

    // Check for couple seat validation
    const coupleSeats = selectedSeats.filter((seat) => seat.type === 2);
    if (coupleSeats.length > 0 && coupleSeats.length % 2 !== 0) {
      // Show modal warning for odd number of couple seats
      setCoupleSeatWarning({
        isOpen: true,
        selectedCount: coupleSeats.length,
        onCorrect: () => {
          setCoupleSeatWarning(null);
          // Clear couple seat selections to allow user to reselect
          clearCoupleSeats();
        },
        onCancel: () => {
          setCoupleSeatWarning(null);
        },
      });
      return;
    }

    try {
      setLoading(true);
      const seatsByType = selectedSeats.reduce((acc, seat) => {
        if (!acc[seat.type]) {
          acc[seat.type] = [];
        }
        acc[seat.type].push(`${seat.row}${seat.col}`);
        return acc;
      }, {} as Record<number, string[]>);

      const sections = Object.entries(seatsByType).map(([typeId, seatIds]) => ({
        seat_type_id: parseInt(typeId),
        seat_ids: seatIds,
      }));

      const bulkData = {
        seat_column: layoutCols,
        sections: sections,
        cinema_room_id: room.id.toString(),
      };

      await seatsApi.createBulk(bulkData);
      await loadSeats();
      clearLayout();
      onUpdate?.();

      setError(null);
    } catch (err) {
      setError("Failed to create seats");
      console.error("Error creating seats:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete seat (soft delete)
  const handleDeleteSeat = async (databaseId: string) => {
    try {
      setLoading(true);
      await seatsApi.softDelete(databaseId);
      await loadSeats();
      onUpdate?.();
      setError(null);
    } catch (err) {
      setError("Failed to delete seat");
      console.error("Error deleting seat:", err);
    } finally {
      setLoading(false);
    }
  };

  // Get cell styling with optimized performance and better contrast
  const getCellStyle = (
    cell: SeatLayoutCell,
    rowIndex: number,
    colIndex: number
  ) => {
    let baseStyle =
      "w-8 h-8 border flex items-center justify-center text-xs font-medium cursor-pointer relative transition-all duration-150 hover:scale-105 rounded-md shadow-sm ";

    // Check if in drag area
    const inDragArea =
      dragArea &&
      rowIndex >= dragArea.startRow &&
      rowIndex <= dragArea.endRow &&
      colIndex >= dragArea.startCol &&
      colIndex <= dragArea.endCol;

    if (cell.type === "seat") {
      // Handle couple seats with special styling
      if (cell.isCoupleSeat) {
        const partnerCell = cell.couplePartner
          ? seatLayout.flat().find((c) => c.id === cell.couplePartner)
          : null;
        const isLeftSeat = partnerCell && partnerCell.column > cell.column;

        if (cell.exists) {
          if (cell.isDeleted) {
            // Deleted couple seat with low contrast
            baseStyle += isLeftSeat
              ? "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 rounded-l-lg rounded-r-none border-r-0 opacity-60"
              : "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 rounded-r-lg rounded-l-none opacity-60";
          } else {
            // Existing couple seat
            baseStyle += isLeftSeat
              ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white border-purple-400 shadow-purple-500/25 rounded-l-lg rounded-r-none border-r-0"
              : "bg-gradient-to-r from-purple-500 to-purple-600 text-white border-purple-400 shadow-purple-500/25 rounded-r-lg rounded-l-none";
          }
        } else {
          // New couple seat to be created
          baseStyle += isLeftSeat
            ? "bg-gradient-to-r from-purple-400/80 to-purple-500/80 text-white border-purple-300 shadow-purple-400/20 backdrop-blur-sm rounded-l-lg rounded-r-none border-r-0"
            : "bg-gradient-to-r from-purple-400/80 to-purple-500/80 text-white border-purple-300 shadow-purple-400/20 backdrop-blur-sm rounded-r-lg rounded-l-none";
        }
      } else {
        // Regular seats
        if (cell.exists) {
          if (cell.isDeleted) {
            // Deleted seat with low contrast styling
            const typeColors = {
              1: "bg-gradient-to-br from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 opacity-60", // Standard
              2: "bg-gradient-to-br from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 opacity-60", // VIP
              3: "bg-gradient-to-br from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 opacity-60", // Premium
            };
            baseStyle +=
              typeColors[cell.seatType?.id as keyof typeof typeColors] ||
              "bg-gradient-to-br from-gray-300 to-gray-400 text-gray-600 border-gray-300 shadow-gray-300/20 opacity-60";
          } else {
            // Existing seat with high contrast and glass effect
            const typeColors = {
              1: "bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-400 shadow-blue-500/25", // Standard
              2: "bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-400 shadow-purple-500/25", // VIP (shouldn't happen for couple)
              3: "bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-400 shadow-amber-500/25", // Premium
            };
            baseStyle +=
              typeColors[cell.seatType?.id as keyof typeof typeColors] ||
              "bg-gradient-to-br from-slate-500 to-slate-600 text-white border-slate-400 shadow-slate-500/25";
          }
        } else {
          // New seat to be created with high contrast preview
          const typeColors = {
            1: "bg-gradient-to-br from-blue-400/80 to-blue-500/80 text-white border-blue-300 shadow-blue-400/20 backdrop-blur-sm", // Standard
            2: "bg-gradient-to-br from-purple-400/80 to-purple-500/80 text-white border-purple-300 shadow-purple-400/20 backdrop-blur-sm", // VIP (shouldn't happen for couple)
            3: "bg-gradient-to-br from-amber-400/80 to-amber-500/80 text-white border-amber-300 shadow-amber-400/20 backdrop-blur-sm", // Premium
          };
          baseStyle +=
            typeColors[cell.seatType?.id as keyof typeof typeColors] ||
            "bg-gradient-to-br from-slate-400/80 to-slate-500/80 text-white border-slate-300 shadow-slate-400/20 backdrop-blur-sm";
        }
      }
    } else {
      // Empty cell with better contrast for dark theme
      baseStyle +=
        "bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 border-slate-300 text-slate-700 shadow-slate-200/50";
    }

    if (inDragArea && isDragging && !cell.exists) {
      baseStyle += " ring-2 ring-primary/60 bg-primary/30 border-primary/50";
    }

    return baseStyle;
  };

  // Computed values
  const selectedSeats = getSelectedSeats();
  const existingSeatsCount = seats.filter((s) => !s.is_deleted).length;
  const deletedSeatsCount = seats.filter((s) => s.is_deleted).length;
  const totalSeatsCount = existingSeatsCount + deletedSeatsCount;

  return {
    // State
    loading,
    error,
    seats,
    layoutRows,
    layoutCols,
    seatLayout,
    selectedSeatType,
    dragArea,
    isDragging,
    selectedSeats,
    existingSeatsCount,
    deletedSeatsCount,
    totalSeatsCount,
    coupleSeatWarning,

    // Actions
    setLayoutRows,
    setLayoutCols,
    setSelectedSeatType,
    setError,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleCellClick,
    clearLayout,
    clearCoupleSeats,
    handleCreateSeats,
    handleDeleteSeat,
    getCellStyle,
    refreshSeatsData, // New refresh function
  };
};
