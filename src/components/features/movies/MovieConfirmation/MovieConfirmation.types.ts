import { Movie } from "../MovieForm/MovieForm.types";

export interface MovieConfirmationProps {
  movie: Movie;
  onConfirm: () => void;
  onCancel: () => void;
}
