import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Edit,
  Plus,
  Save,
  Loader2,
  Crown,
  Eye,
  Languages,
} from "lucide-react";

interface VersionFormData {
  format: string;
  language: string;
}

interface VersionFormProps {
  isCreating: boolean;
  formData: VersionFormData;
  setFormData: (data: VersionFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  loading: boolean;
}

export function VersionForm({
  isCreating,
  formData,
  setFormData,
  onSubmit,
  onCancel,
  loading,
}: VersionFormProps) {
  return (
    <Card className="glass-effect border-teal-500/30 backdrop-blur-xl shadow-xl shadow-teal-500/10 animate-slide-up animation-delay-400">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-teal-500/25 to-cyan-600/25 rounded-xl shadow-lg">
            {isCreating ? (
              <Plus className="h-6 w-6 text-teal-400" />
            ) : (
              <Edit className="h-6 w-6 text-teal-400" />
            )}
          </div>
          <div>
            <h4 className="text-teal-300 font-bold text-xl">
              {isCreating ? "Create New Version" : "Edit Version"}
            </h4>
            <p className="text-teal-200/80 text-sm">
              {isCreating
                ? "Add a new movie version format"
                : "Update version information"}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-teal-300 mb-3">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Format *
                </div>
              </label>
              <select
                value={formData.format}
                onChange={(e) =>
                  setFormData({ ...formData, format: e.target.value })
                }
                className="w-full px-4 py-3 glass-effect bg-gray-800/50 border-teal-500/30 text-white focus:border-teal-400/70 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300 rounded-xl text-lg"
                required
              >
                <option value="">Select format...</option>
                <option value="2D">2D Standard</option>
                <option value="3D">3D Experience</option>
                <option value="IMAX">IMAX Premium</option>
                <option value="4DX">4DX Motion</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-teal-300 mb-3">
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4" />
                  Language *
                </div>
              </label>
              <select
                value={formData.language}
                onChange={(e) =>
                  setFormData({ ...formData, language: e.target.value })
                }
                className="w-full px-4 py-3 glass-effect bg-gray-800/50 border-teal-500/30 text-white focus:border-teal-400/70 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300 rounded-xl text-lg"
                required
              >
                <option value="">Select language...</option>
                <option value="Long Tieng">Long Tieng (Dubbed)</option>
                <option value="Thuyet Minh">Thuyet Minh (Narrated)</option>
                <option value="Vietsub">Vietsub (Subtitled)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 text-lg rounded-xl shadow-2xl hover:shadow-teal-500/30 transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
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
                    {isCreating ? "Create Version" : "Update Version"}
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