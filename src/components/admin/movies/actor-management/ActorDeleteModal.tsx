import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  X as XMarkIcon,
  AlertTriangle,
  Loader2,
  Trash2,
} from "lucide-react";
import { Actor } from "@/api/modules/movies";

interface ActorDeleteModalProps {
  deleteDialog: {
    actor: Actor;
    type: "soft" | "hard";
  } | null;
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
}

export function ActorDeleteModal({
  deleteDialog,
  onCancel,
  onConfirm,
  loading,
}: ActorDeleteModalProps) {
  if (!deleteDialog) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <Card className="glass-effect border border-red-500/30 backdrop-blur-xl shadow-2xl shadow-red-500/20 max-w-md w-full mx-4 rounded-2xl">
        <div className="p-8 text-center">
          <div className="relative mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-3xl shadow-2xl border border-red-500/30">
              <AlertTriangle className="h-10 w-10 text-red-400" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-700/10 rounded-3xl blur-xl"></div>
          </div>

          <h3 className="text-2xl font-bold text-red-300 mb-3">
            {deleteDialog.type === "soft"
              ? "Archive Actor"
              : "Delete Actor Permanently"}
          </h3>
          <p className="text-gray-400 mb-2">
            Are you sure you want to{" "}
            {deleteDialog.type === "soft"
              ? "archive"
              : "permanently delete"}{" "}
            <span className="font-semibold text-white">
              "{deleteDialog.actor.name}"
            </span>
            ?
          </p>
          {deleteDialog.type === "hard" && (
            <p className="text-red-400 text-sm font-medium mb-6">
              ⚠️ This action cannot be undone and will permanently remove
              all data.
            </p>
          )}

          <div className="flex gap-4 justify-center mt-6">
            <Button
              onClick={onCancel}
              variant="outline"
              className="glass-effect border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 transition-all duration-300 px-6 py-3 font-semibold"
              disabled={loading}
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={loading}
              className={`${
                deleteDialog.type === "soft"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-amber-500/25"
                  : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-red-500/25"
              } text-white font-bold px-6 py-3 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] relative overflow-hidden`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              {loading ? (
                <div className="relative flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="relative flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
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