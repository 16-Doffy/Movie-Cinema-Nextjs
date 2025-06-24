import React from "react";
import Modal from "@/components/ui/Modal/Modal";
import MovieConfirmation from "./MovieConfirmation";
import { Movie } from "../MovieForm/MovieForm.types";

interface DeleteMovieModalProps {
  open: boolean;
  movie: Movie | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteMovieModal: React.FC<DeleteMovieModalProps> = ({ open, movie, onConfirm, onCancel }) => {
  if (!movie) return null;
  return (
    <Modal isOpen={open} onClose={onCancel}>
      <MovieConfirmation movie={movie} onConfirm={onConfirm} onCancel={onCancel} />
    </Modal>
  );
};

export default DeleteMovieModal; 