export interface Movie {
  id: number;
  name: string;
  duration?: number;
  releaseDate?: string;
  director?: string;
  cast?: string[];
  genre?: string;
  rating?: string;
  format?: string;
  description?: string;
  poster?: string;
  language?: string;
}

export interface Version {
  id: number;
  name: string;
}

export interface ShowTime {
  id: number;
  cinema_room_id: number;
  start_movie_time: string;
  end_movie_time: string;
  movie: {
    id: number;
    name: string;
  };
  version: Version;
}

export interface RoomShowtimeProps {
  movie: Movie;
}