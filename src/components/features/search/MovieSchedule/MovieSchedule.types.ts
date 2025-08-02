import { Movie } from "../MovieCard/MovieCard.types";

export interface MovieScheduleProps {
  movie: Movie;
  onClose: () => void;
}

export interface DateOption {
  value: string;
  display: string;
}

export interface TimeOption {
  time: string;
  schedule: any; // Schedule type from API
}