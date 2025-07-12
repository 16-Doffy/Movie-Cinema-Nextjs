"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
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
  ChevronUp,
  ChevronDown,
  Filter,
  RefreshCw,
  List,
  Grid3X3,
  RotateCcw,
} from "lucide-react";
import {
  CinemaRoom,
  CreateCinemaRoomDto,
  UpdateCinemaRoomDto,
  SeatType,
  CinemaRoomFilters,
} from "@/api/modules/cinema-rooms";
import RoomForm from "../../../components/admin/cinema-rooms/RoomForm";
import RoomDetailModal from "../../../components/admin/cinema-rooms/RoomDetailModal";
import CoupleSeatWarningModal from "../../../components/admin/cinema-rooms/CoupleSeatWarningModal";
import { useAdminCinemaRooms } from "@/hooks/features/use-admin-cinema-rooms";
import { Pagination } from "@/components/ui/pagination";

interface RoomManagementProps {
  seatTypes: SeatType[];
  seatTypesError?: string | null;
}

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function RoomManagement({
  seatTypes,
  seatTypesError,
}: RoomManagementProps) {
  // Server-side filter states
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("cinemaRoom.id");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
  const [showDeleted, setShowDeleted] = useState<boolean>(false);

  // UI states
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<CinemaRoom | null>(null);
  const [showRoomDetail, setShowRoomDetail] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<CinemaRoom | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");
  const [coupleSeatWarning, setCoupleSeatWarning] = useState<{
    isOpen: boolean;
    selectedCount: number;
    onCorrect: () => void;
  } | null>(null);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Build filters for API
  const filters: CinemaRoomFilters = useMemo(() => {
    const baseFilters: CinemaRoomFilters = {
      page,
      take: itemsPerPage,
      sortBy,
      sortOrder,
    };

    if (debouncedSearchTerm) {
      baseFilters.search = debouncedSearchTerm;
    }

    return baseFilters;
  }, [page, itemsPerPage, debouncedSearchTerm, sortBy, sortOrder]);

  // Use the hook with server-side filters
  const {
    cinemaRooms,
    pagination,
    loading,
    error,
    searchLoading,
    createCinemaRoom,
    updateCinemaRoom,
    softDeleteCinemaRoom,
    hardDeleteCinemaRoom,
    restoreCinemaRoom,
    searchCinemaRooms,
    refreshCinemaRooms,
  } = useAdminCinemaRooms(filters);

  // Client-side filtering for status and deleted items (backend doesn't support these filters)
  const filteredCinemaRooms = useMemo(() => {
    if (!Array.isArray(cinemaRooms)) return [];

    let filtered = cinemaRooms;

    // Filter by deleted status if showDeleted is false
    if (!showDeleted) {
      filtered = filtered.filter((room) => !room.is_deleted);
    }

    // Filter by status
    if (filterStatus === "active") {
      filtered = filtered.filter((room) => !room.is_deleted);
    } else if (filterStatus === "deleted") {
      filtered = filtered.filter((room) => room.is_deleted);
    }

    return filtered;
  }, [cinemaRooms, filterStatus, showDeleted]);

  // Sortable column configuration
  const sortableColumns = [
    { key: "cinemaRoom.id", label: "ID" },
    { key: "cinemaRoom.cinema_room_name", label: "Room Name" },
  ];

  // Handle pagination
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setPage(1);
  }, []);

  // Handle sorting
  const handleSort = useCallback(
    (columnKey: string) => {
      if (sortBy === columnKey) {
        setSortOrder(sortOrder === "ASC" ? "DESC" : "ASC");
      } else {
        setSortBy(columnKey);
        setSortOrder("ASC");
      }
      setPage(1);
    },
    [sortBy, sortOrder]
  );

  // Handle form submission
  const handleFormSubmit = useCallback(
    async (data: CreateCinemaRoomDto | UpdateCinemaRoomDto) => {
      const success = editingRoom
        ? await updateCinemaRoom(editingRoom.id, data as UpdateCinemaRoomDto)
        : await createCinemaRoom(data as CreateCinemaRoomDto);

      if (success) {
        setShowForm(false);
        setEditingRoom(null);
      }
    },
    [editingRoom, updateCinemaRoom, createCinemaRoom]
  );

  // Handle actions
  const handleCreate = useCallback(() => {
    setEditingRoom(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((room: CinemaRoom) => {
    setEditingRoom(room);
    setShowForm(true);
  }, []);

  const handleViewRoomDetail = useCallback((room: CinemaRoom) => {
    setSelectedRoom(room);
    setShowRoomDetail(true);
  }, []);

  const handleSoftDelete = useCallback(
    async (id: number) => {
      if (window.confirm("Are you sure you want to delete this cinema room?")) {
        await softDeleteCinemaRoom(id);
      }
    },
    [softDeleteCinemaRoom]
  );

  const handleRestore = useCallback(
    async (id: number) => {
      if (
        window.confirm("Are you sure you want to restore this cinema room?")
      ) {
        await restoreCinemaRoom(id);
      }
    },
    [restoreCinemaRoom]
  );

  const handleHardDelete = useCallback(
    async (id: number) => {
      if (
        window.confirm(
          "Are you sure you want to permanently delete this cinema room? This action cannot be undone."
        )
      ) {
        await hardDeleteCinemaRoom(id);
      }
    },
    [hardDeleteCinemaRoom]
  );

  const handleCancel = useCallback(() => {
    setShowForm(false);
    setEditingRoom(null);
  }, []);

  const handleCloseRoomDetail = useCallback(() => {
    setShowRoomDetail(false);
    setSelectedRoom(null);
    setCoupleSeatWarning(null); // Clear couple seat warning when closing room detail modal
  }, []);

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setFilterStatus("all");
    setShowDeleted(false);
    setSortBy("cinemaRoom.id");
    setSortOrder("DESC");
    setPage(1);
  }, []);

  const handleSearch = useCallback(
    async (term: string) => {
      if (term.trim()) {
        setSearchTerm(term);
        setPage(1);
        await searchCinemaRooms(term);
      }
    },
    [searchCinemaRooms]
  );

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchTerm]);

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

  const getSortIcon = (columnKey: string) => {
    if (sortBy !== columnKey) {
      return <ChevronUp className="h-4 w-4 text-muted-foreground opacity-50" />;
    }
    return sortOrder === "ASC" ? (
      <ChevronUp className="h-4 w-4 text-primary" />
    ) : (
      <ChevronDown className="h-4 w-4 text-primary" />
    );
  };

  if (loading && (!Array.isArray(cinemaRooms) || cinemaRooms.length === 0)) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Search and Filters */}
      <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl">
        <CardHeader className="pb-4"> </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
              <Input
                placeholder="Search by room name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 glass-effect border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Search cinema rooms by name"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="glass-effect border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
              aria-label="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="deleted">Deleted Only</option>
            </select>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleted(!showDeleted)}
                aria-label={
                  showDeleted ? "Hide deleted rooms" : "Show deleted rooms"
                }
                className={`glass-effect border-border/50 transition-all duration-300 ${
                  showDeleted
                    ? "bg-primary/10 border-primary/50 text-primary"
                    : "hover:border-primary/50"
                }`}
              >
                <Archive className="h-4 w-4 mr-2" />
                {showDeleted ? "Hide Deleted" : "Show Deleted"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                aria-label="Clear all filters"
                className="glass-effect border-border/50 hover:border-primary/50 transition-all duration-300"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Clear
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "table" : "grid")
                }
                aria-label={
                  viewMode === "grid"
                    ? "Switch to table view"
                    : "Switch to grid view"
                }
                className="glass-effect border-border/50 hover:border-primary/50 transition-all duration-300"
              >
                {viewMode === "grid" ? (
                  <List className="h-4 w-4" />
                ) : (
                  <Grid3X3 className="h-4 w-4" />
                )}
              </Button>
              <Button
                onClick={handleCreate}
                aria-label="Add new cinema room"
                className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Room
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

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

      {/* Results Section */}
      {filteredCinemaRooms.length > 0 ? (
        <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl">
          <CardHeader></CardHeader>
          <CardContent>
            {/* Table View */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border" role="table">
                <thead className="bg-muted/50">
                  <tr>
                    {sortableColumns.map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted/80 transition-colors duration-200"
                        onClick={() => handleSort(column.key)}
                      >
                        <div className="flex items-center gap-2">
                          <span>{column.label}</span>
                          {getSortIcon(column.key)}
                        </div>
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-background divide-y divide-border">
                  {filteredCinemaRooms.map((room) => (
                    <tr
                      key={room.id}
                      className={`hover:bg-muted/30 transition-colors duration-200 ${
                        room.is_deleted ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-foreground">
                        {room.id}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {room.cinema_room_name}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getRoomStatusBadge(room)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleViewRoomDetail(room)}
                            disabled={room.is_deleted}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                            size="sm"
                            aria-label={`Manage seats for ${room.cinema_room_name}`}
                          >
                            <Building2 className="h-4 w-4 mr-1" />
                            Manage Seats
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(room)}
                            disabled={room.is_deleted}
                            aria-label={`Edit ${room.cinema_room_name}`}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          {room.is_deleted ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRestore(room.id)}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                              aria-label={`Restore ${room.cinema_room_name}`}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSoftDelete(room.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              aria-label={`Delete ${room.cinema_room_name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && (
              <div className="mt-8 pt-6 border-t border-border/50 bg-muted/20 rounded-lg p-4">
                <Pagination
                  currentPage={page}
                  totalPages={pagination?.totalPages || 1}
                  totalItems={pagination?.total || 0}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handlePageChange}
                  onItemsPerPageChange={handleItemsPerPageChange}
                  showItemsPerPage={true}
                  itemsPerPageOptions={[6, 12, 24, 48]}
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-border/50 backdrop-blur-xl shadow-2xl">
          <div className="relative p-16 text-center">
            <div className="flex flex-col items-center gap-8 max-w-lg mx-auto">
              <div className="relative">
                <div className="p-8 bg-gradient-to-br from-primary/10 to-violet-500/10 rounded-full glass-effect-strong shadow-2xl">
                  <Building2 className="h-16 w-16 text-primary" />
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping"></div>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                  {searchTerm || filterStatus !== "all"
                    ? "No matching rooms"
                    : "No cinema rooms yet"}
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                  {searchTerm || filterStatus !== "all"
                    ? "No rooms match your current filters. Try adjusting your search criteria or create a new room."
                    : "Ready to create your first cinema room? Start building your cinema infrastructure."}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {searchTerm || filterStatus !== "all" ? (
                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    aria-label="Clear all filters"
                    className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-300"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                ) : (
                  <Button
                    onClick={handleCreate}
                    aria-label="Create first cinema room"
                    className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold shadow-lg shadow-red-500/25 hover:shadow-red-500/40 transition-all duration-300 hover:scale-105 px-8 py-4 text-lg"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create First Room
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
        onUpdate={refreshCinemaRooms}
        seatTypes={seatTypes}
        seatTypesError={seatTypesError}
        onCoupleSeatWarning={setCoupleSeatWarning}
      />

      {/* Couple Seat Warning Modal */}
      <CoupleSeatWarningModal
        isOpen={coupleSeatWarning?.isOpen || false}
        selectedCount={coupleSeatWarning?.selectedCount || 0}
        onCorrect={coupleSeatWarning?.onCorrect || (() => {})}
      />
    </div>
  );
}
