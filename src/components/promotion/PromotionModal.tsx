import { useState } from "react";
import { XCircle } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const PromotionModal = ({ isOpen, onClose, children }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="glass-effect-ultra rounded-2xl p-8 w-full max-w-md animate-fade-in-up">
        {children}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-primary transition-colors duration-200"
        >
          <XCircle className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default PromotionModal;
