import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Edit,
  Plus,
  Save,
  Loader2,
  Crown,
} from "lucide-react";

interface GenreFormData {
  genre_name: string;
}

interface GenreFormProps {
  isCreating: boolean;
  formData: GenreFormData;
  setFormData: (data: GenreFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  loading: boolean;
}

export function GenreForm({
  isCreating,
  formData,
  setFormData,
  onSubmit,
  onCancel,
  loading,
}: GenreFormProps) {
  return (
    <Card className="glass-effect border-purple-500/30 backdrop-blur-xl shadow-xl shadow-purple-500/10 animate-slide-up animation-delay-400">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-500/25 to-indigo-600/25 rounded-xl shadow-lg">
            {isCreating ? (
              <Plus className="h-6 w-6 text-purple-400" />
            ) : (
              <Edit className="h-6 w-6 text-purple-400" />
            )}
          </div>
          <div>
            <h4 className="text-purple-300 font-bold text-xl">
              {isCreating ? "Create New Genre" : "Edit Genre"}
            </h4>
            <p className="text-purple-200/80 text-sm">
              {isCreating
                ? "Add a new movie genre"
                : "Update genre information"}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-purple-300 mb-3">
              Genre Name *
            </label>
            <Input
              value={formData.genre_name}
              onChange={(e) =>
                setFormData({ genre_name: e.target.value })
              }
              placeholder="Enter genre name (e.g., Action, Comedy, Drama)..."
              className="glass-effect bg-gray-800/50 border-purple-500/30 text-white placeholder-gray-400 focus:border-purple-400/70 focus:ring-2 focus:ring-purple-500/20 transition-all duration-300 py-3 text-lg rounded-xl"
            />
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 text-lg rounded-xl shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Save className="h-5 w-5" />
                  <span>
                    {isCreating ? "Create Genre" : "Update Genre"}
                  </span>
                  <Crown className="h-4 w-4" />
                </div>
              )}
            </Button>

            <Button
              type="button"
              onClick={onCancel}
              variant="outline"
              className="glass-effect border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 px-6 py-3 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
} 