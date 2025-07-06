import { cinemaRoomsApi } from "@/api/modules/cinema-rooms";
import { CinemaRoom } from "@/api/modules/cinema-rooms";

// Cache for cinema rooms to avoid repeated API calls
let cinemaRoomsCache: CinemaRoom[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch cinema rooms with caching
 */
export async function getCinemaRooms(): Promise<CinemaRoom[]> {
  const now = Date.now();
  
  // Return cached data if it's still fresh
  if (cinemaRoomsCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return cinemaRoomsCache;
  }
  
  try {
    const rooms = await cinemaRoomsApi.getAll();
    cinemaRoomsCache = rooms;
    cacheTimestamp = now;
    return rooms;
  } catch (error) {
    console.error("Error fetching cinema rooms:", error);
    // Return cached data if available, otherwise empty array
    return cinemaRoomsCache || [];
  }
}

/**
 * Get cinema room name by ID
 */
export async function getCinemaRoomName(roomId: number): Promise<string> {
  try {
    const rooms = await getCinemaRooms();
    const room = rooms.find(r => r.id === roomId);
    return room?.cinema_room_name || `Room ${roomId}`;
  } catch (error) {
    console.error("Error getting cinema room name:", error);
    return `Room ${roomId}`;
  }
}

/**
 * Get full cinema room by ID
 */
export async function getCinemaRoom(roomId: number): Promise<CinemaRoom | null> {
  try {
    const rooms = await getCinemaRooms();
    return rooms.find(r => r.id === roomId) || null;
  } catch (error) {
    console.error("Error getting cinema room:", error);
    return null;
  }
}

/**
 * Create a mapping object for multiple room lookups
 */
export async function getCinemaRoomMap(): Promise<Record<number, CinemaRoom>> {
  try {
    const rooms = await getCinemaRooms();
    return rooms.reduce((map, room) => {
      map[room.id] = room;
      return map;
    }, {} as Record<number, CinemaRoom>);
  } catch (error) {
    console.error("Error creating cinema room map:", error);
    return {};
  }
}

/**
 * Clear the cache (useful for testing or force refresh)
 */
export function clearCinemaRoomsCache(): void {
  cinemaRoomsCache = null;
  cacheTimestamp = 0;
} 