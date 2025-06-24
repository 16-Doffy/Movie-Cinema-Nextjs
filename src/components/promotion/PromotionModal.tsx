import { XCircle } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const PromotionModal = ({ isOpen, onClose, children }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" aria-modal="true">
      {/* Backdrop overlay button */}
      <button
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-default"
        aria-label="Close modal"
      />

      {/* Modal content container */}
      <div className="relative flex items-center justify-center min-h-full p-4 pointer-events-none">
        <div className="glass-effect-ultra rounded-2xl p-8 w-full max-w-md animate-fade-in-up relative pointer-events-auto">
          {children}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-primary transition-colors duration-200"
            aria-label="Close modal"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromotionModal;
