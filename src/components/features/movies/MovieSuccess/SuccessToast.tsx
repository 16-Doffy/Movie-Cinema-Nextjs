import React from "react";
import MovieSuccess from "./MovieSuccess";

interface SuccessToastProps {
  open: boolean;
  message?: string;
}

const SuccessToast: React.FC<SuccessToastProps> = ({ open, message }) => {
  if (!open) return null;
  return <MovieSuccess message={message} />;
};

export default SuccessToast; 