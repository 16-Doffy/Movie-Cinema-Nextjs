import React from "react";
import { movieSuccessStyles } from "./MovieSuccess.styles";

interface MovieSuccessProps {
  message?: string;
}

const MovieSuccess: React.FC<MovieSuccessProps> = ({ message }) => (
  <div className={movieSuccessStyles.container}>
    <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
    <span className={movieSuccessStyles.message}>{message || "Success!"}</span>
  </div>
);

export default MovieSuccess;
