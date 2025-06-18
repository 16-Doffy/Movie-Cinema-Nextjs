import React from "react";
import { Movie } from "../MovieForm/MovieForm.types";
import { movieConfirmationStyles } from "./MovieConfirmation.styles";
import { Trash2 } from "lucide-react";

interface MovieConfirmationProps {
  movie: Movie;
  onConfirm: () => void;
  onCancel: () => void;
}

const MovieConfirmation: React.FC<MovieConfirmationProps> = ({ movie, onConfirm, onCancel }) => (
  <div className={movieConfirmationStyles.container}>
    <h2 className={movieConfirmationStyles.title}>
      <Trash2 className="w-6 h-6 text-[#FF3333]" />
      Delete Movie
    </h2>
    <p className={movieConfirmationStyles.text}>
      Are you sure you want to <span className="text-[#FF3333] font-bold">delete</span> the following movie?
    </p>
    <div className={movieConfirmationStyles.movieName}>{movie.nameEN} ({movie.nameVN})</div>
    <div className={movieConfirmationStyles.buttonGroup}>
      <button onClick={onConfirm} className={movieConfirmationStyles.confirmButton}>
        <Trash2 className="inline w-5 h-5 mr-2 -mt-1" /> Delete
      </button>
      <button onClick={onCancel} className={movieConfirmationStyles.cancelButton}>Cancel</button>
    </div>
  </div>
);

export default MovieConfirmation;
