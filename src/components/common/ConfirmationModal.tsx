"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, XCircle, Info, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info" | "success";
  loading?: boolean;
  icon?: "delete" | "restore" | "warning" | "info" | "success" | "error";
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "warning",
  loading = false,
  icon,
}: ConfirmationModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          iconBg: "bg-red-600/20",
          iconColor: "text-red-400",
          confirmBtn: "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/25",
        };
      case "warning":
        return {
          iconBg: "bg-amber-600/20",
          iconColor: "text-amber-400",
          confirmBtn: "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/25",
        };
      case "info":
        return {
          iconBg: "bg-blue-600/20",
          iconColor: "text-blue-400",
          confirmBtn: "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25",
        };
      case "success":
        return {
          iconBg: "bg-emerald-600/20",
          iconColor: "text-emerald-400",
          confirmBtn: "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 shadow-lg shadow-emerald-500/25",
        };
      default:
        return {
          iconBg: "bg-amber-600/20",
          iconColor: "text-amber-400",
          confirmBtn: "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/25",
        };
    }
  };

  const getIcon = () => {
    if (icon === "delete") return Trash2;
    if (icon === "restore") return RotateCcw;
    if (icon === "success") return CheckCircle;
    if (icon === "error") return XCircle;
    if (icon === "info") return Info;
    return AlertTriangle; // Default warning icon
  };

  const styles = getVariantStyles();
  const IconComponent = getIcon();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      {/* Modal */}
      <Card className="bg-gray-800 border-gray-700 p-6 max-w-md w-full mx-4">
        <div className="text-center">
          <div className={`p-3 ${styles.iconBg} rounded-full w-fit mx-auto mb-4`}>
            <IconComponent className={`h-8 w-8 ${styles.iconColor}`} />
          </div>
          
          <h3 className="text-lg font-semibold text-white mb-2">
            {title}
          </h3>
          
          <p className="text-gray-400 mb-6">
            {message}
          </p>
          
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-gray-600 text-gray-300 hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all duration-300"
            >
              {cancelText}
            </Button>
            
            <Button
              onClick={onConfirm}
              disabled={loading}
              className={`${styles.confirmBtn} text-white transition-all duration-300 relative overflow-hidden`}
            >
              {loading && (
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              )}
              
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </div>
              ) : (
                confirmText
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Convenience hook for managing confirmation state
export function useConfirmation() {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<Partial<ConfirmationModalProps>>({});

  const showConfirmation = (confirmationConfig: Partial<ConfirmationModalProps>) => {
    setConfig(confirmationConfig);
    setIsOpen(true);
  };

  const hideConfirmation = () => {
    setIsOpen(false);
    setConfig({});
  };

  return {
    isOpen,
    config,
    showConfirmation,
    hideConfirmation,
  };
}
