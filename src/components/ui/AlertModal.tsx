import React from "react";
import Alert from "./Alert/Alert";
import { AlertProps } from "./Alert/Alert.types";

interface AlertModalProps extends Omit<AlertProps, "onClose"> {
  isOpen: boolean;
  onClose: () => void;
}

const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  ...alertProps
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative max-w-md w-full mx-4 animate-in fade-in-0 zoom-in-95 duration-200">
        <Alert {...alertProps} onClose={onClose} className="shadow-2xl" />
      </div>
    </div>
  );
};

export default AlertModal;
