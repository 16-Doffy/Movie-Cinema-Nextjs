import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  X as XMarkIcon,
  AlertTriangle,
  Loader2,
  Trash2,
  Archive,
  Shield,
} from "lucide-react";
import { Version } from "@/api/modules/movies";

interface VersionDeleteModalProps {
  deleteDialog: {
    version: Version;
    type: "soft" | "hard";
  } | null;
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
}

export function VersionDeleteModal({
  deleteDialog,
  onCancel,
  onConfirm,
  loading,
}: VersionDeleteModalProps) {
  if (!deleteDialog) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <Card className="glass-effect bg-gradient-to-br from-gray-800/90 to-gray-900/90 border-gray-700/50 backdrop-blur-xl shadow-2xl shadow-gray-900/50 p-8 max-w-md w-full mx-4 rounded-2xl">
        <div className="text-center">
          <div className="relative mb-6">
            <div
              className={`p-4 rounded-2xl w-fit mx-auto shadow-2xl ${
                deleteDialog.type === "soft"
                  ? "bg-gradient-to-br from-amber-600/20 to-orange-600/20 border border-amber-500/30"
                  : "bg-gradient-to-br from-red-600/20 to-red-700/20 border border-red-500/30"
              }`}
            >
              {deleteDialog.type === "soft" ? (
                <Archive className="h-8 w-8 text-amber-400" />
              ) : (
                <AlertTriangle className="h-8 w-8 text-red-400" />
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-amber-500/10 rounded-2xl blur-xl"></div>
          </div>

          <h3 className="text-2xl font-bold text-white mb-3">
            {deleteDialog.type === "soft"
              ? "Archive Version"
              : "Delete Version"}
          </h3>
          <p className="text-gray-400 text-lg mb-2">
            Are you sure you want to{" "}
            <span
              className={
                deleteDialog.type === "soft"
                  ? "text-amber-400"
                  : "text-red-400"
              }
            >
              {deleteDialog.type === "soft"
                ? "archive"
                : "permanently delete"}
            </span>{" "}
            the version
          </p>
          <p className="text-white font-bold text-xl mb-6">
            "{deleteDialog.version.name}"?
          </p>
          {deleteDialog.type === "hard" && (
            <div className="flex items-center gap-2 justify-center mb-6 glass-effect p-3 rounded-lg border border-red-500/30 bg-red-500/10">
              <Shield className="h-4 w-4 text-red-400" />
              <span className="text-red-300 text-sm font-medium">
                This action cannot be undone
              </span>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <Button
              onClick={onCancel}
              variant="outline"
              className="glass-effect border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 px-6 py-3 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={loading}
              className={`px-6 py-3 font-bold rounded-xl shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100 ${
                deleteDialog.type === "soft"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-amber-500/25 hover:shadow-amber-500/40"
                  : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-red-500/25 hover:shadow-red-500/40"
              } text-white disabled:from-gray-600 disabled:to-gray-700`}
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  {deleteDialog.type === "soft" ? (
                    <Archive className="h-4 w-4" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  <span>
                    {deleteDialog.type === "soft"
                      ? "Archive"
                      : "Delete"}
                  </span>
                </div>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
} 