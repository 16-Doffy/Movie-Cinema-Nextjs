"use client";

import { memo } from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Movie } from "@/api/modules/movies";

interface DeleteConfirmationModalProps {
  showDeleteDialog: {
    movie: Movie;
    type: "soft" | "hard";
  } | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmationModal = memo(({
  showDeleteDialog,
  onCancel,
  onConfirm,
}: DeleteConfirmationModalProps) => {
  if (!showDeleteDialog) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="bg-gray-800 border-gray-700 p-6 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="p-3 bg-red-600/20 rounded-full w-fit mx-auto mb-4">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            {showDeleteDialog.type === "soft"
              ? "Archive Movie"
              : "Delete Movie"}
          </h3>
          <p className="text-gray-400 mb-6">
            Are you sure you want to{" "}
            {showDeleteDialog.type === "soft"
              ? "archive"
              : "permanently delete"}{" "}
            &ldquo;{showDeleteDialog.movie.name}&rdquo;?{" "}
            {showDeleteDialog.type === "hard" &&
              "This action cannot be undone."}
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={onCancel}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all duration-300"
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              className={`${
                showDeleteDialog.type === "soft"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/25"
                  : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/25"
              } text-white transition-all duration-300`}
            >
              {showDeleteDialog.type === "soft" ? "Archive" : "Delete"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
});

DeleteConfirmationModal.displayName = "DeleteConfirmationModal";
