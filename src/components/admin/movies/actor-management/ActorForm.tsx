import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/ui/FileUpload";
import {
  Edit,
  Plus,
  Save,
  Loader2,
  X as XMarkIcon,
  CheckCircle,
  User,
  Globe,
  Camera,
  Info,
  ChevronDown,
} from "lucide-react";
import { Gender } from "@/api/modules/actors";
import Image from "next/image";

interface ActorFormData {
  name: string;
  stage_name: string;
  gender: Gender;
  date_of_birth: string;
  nationality: string;
  biography: string;
  profile_image: string;
}

interface ActorFormProps {
  isCreating: boolean;
  formData: ActorFormData;
  setFormData: (data: ActorFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  loading: boolean;
}

export function ActorForm({
  isCreating,
  formData,
  setFormData,
  onSubmit,
  onCancel,
  loading,
}: ActorFormProps) {
  const handleImageUpload = (url: string) => {
    setFormData({ ...formData, profile_image: url });
  };

  const handleImageRemove = () => {
    setFormData({ ...formData, profile_image: "" });
  };

  return (
    <Card className="glass-effect border border-blue-500/30 backdrop-blur-xl shadow-xl shadow-blue-500/10 rounded-2xl overflow-hidden animate-slide-up animation-delay-400">
      <div className="p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 shadow-lg">
            {isCreating ? (
              <Plus className="h-8 w-8 text-blue-400" />
            ) : (
              <Edit className="h-8 w-8 text-blue-400" />
            )}
          </div>
          <div>
            <h2 className="text-3xl font-bold text-blue-300 mb-2">
              {isCreating ? "Add New Actor" : "Edit Actor Profile"}
            </h2>
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-blue-400" />
              <span className="text-blue-200 text-sm">
                Create a professional actor profile
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-8">
          {/* Personal Information Section */}
          <div className="glass-effect p-6 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/5 to-cyan-600/5">
            <h3 className="text-blue-300 font-bold text-lg mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="actor-name"
                  className="block text-sm font-bold text-blue-300 mb-2"
                >
                  Full Name *
                </label>
                <Input
                  id="actor-name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter actor's full name"
                  className="glass-effect bg-gray-900/50 border-blue-500/30 text-white placeholder-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300 py-3"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="stage-name"
                  className="block text-sm font-bold text-blue-300 mb-2"
                >
                  Stage Name
                </label>
                <Input
                  id="stage-name"
                  value={formData.stage_name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stage_name: e.target.value,
                    })
                  }
                  placeholder="Professional stage name (optional)"
                  className="glass-effect bg-gray-900/50 border-blue-500/30 text-white placeholder-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300 py-3"
                />
              </div>
            </div>
          </div>

          {/* Demographics Section */}
          <div className="glass-effect p-6 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-green-600/5">
            <h3 className="text-emerald-300 font-bold text-lg mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Demographics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label
                  htmlFor="actor-gender"
                  className="block text-sm font-bold text-emerald-300 mb-2"
                >
                  Gender *
                </label>
                <div className="relative">
                  <select
                    id="actor-gender"
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gender: e.target.value as Gender,
                      })
                    }
                    className="w-full px-4 py-3 glass-effect bg-gray-900/50 border border-emerald-500/30 rounded-xl text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30 transition-all duration-300 appearance-none"
                    required
                  >
                    <option value={Gender.MALE}>Male</option>
                    <option value={Gender.FEMALE}>Female</option>
                    <option value={Gender.OTHER}>Other</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-emerald-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="date-birth"
                  className="block text-sm font-bold text-emerald-300 mb-2"
                >
                  Date of Birth *
                </label>
                <Input
                  id="date-birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      date_of_birth: e.target.value,
                    })
                  }
                  className="glass-effect bg-gray-900/50 border-emerald-500/30 text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30 transition-all duration-300 py-3"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="nationality"
                  className="block text-sm font-bold text-emerald-300 mb-2"
                >
                  Nationality *
                </label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nationality: e.target.value,
                    })
                  }
                  placeholder="Enter nationality"
                  className="glass-effect bg-gray-900/50 border-emerald-500/30 text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30 transition-all duration-300 py-3"
                  required
                />
              </div>
            </div>
          </div>

          {/* Media Section */}
          <div className="glass-effect p-6 rounded-xl border border-purple-500/20 bg-gradient-to-r from-purple-500/5 to-indigo-600/5">
            <h3 className="text-purple-300 font-bold text-lg mb-4 flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Profile Media
            </h3>
            <div>
              <FileUpload
                onUpload={handleImageUpload}
                onRemove={handleImageRemove}
                currentUrl={formData.profile_image}
                label="Profile Image *"
                accept="image/*"
                maxSize={5}
                className=""
              />

              {/* Alternative URL Input (Optional) */}
              <div className="mt-4">
                <label
                  htmlFor="profile-image-url"
                  className="block text-sm font-bold text-purple-300 mb-2"
                >
                  Or Enter Image URL (Alternative)
                </label>
                <Input
                  id="profile-image-url"
                  value={formData.profile_image}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      profile_image: e.target.value,
                    })
                  }
                  placeholder="https://example.com/profile-image.jpg"
                  className="glass-effect bg-gray-900/50 border-purple-500/30 text-white placeholder-gray-400 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30 transition-all duration-300 py-3"
                />
                <p className="text-xs text-purple-200 mt-1">
                  You can also paste an image URL if you prefer not to upload a
                  file
                </p>
              </div>

              {/* Image Preview */}
              {formData.profile_image && (
                <div className="mt-4">
                  <label className="block text-sm font-bold text-purple-300 mb-2">
                    Image Preview
                  </label>
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden glass-effect border border-purple-500/30">
                    <Image
                      src={formData.profile_image}
                      alt="Profile preview"
                      width={361}
                      height={269}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Biography Section */}
          <div className="glass-effect p-6 rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-orange-600/5">
            <h3 className="text-amber-300 font-bold text-lg mb-4 flex items-center gap-2">
              <Info className="h-5 w-5" />
              Biography
            </h3>
            <div>
              <label
                htmlFor="biography"
                className="block text-sm font-bold text-amber-300 mb-2"
              >
                Professional Biography *
              </label>
              <textarea
                id="biography"
                value={formData.biography}
                onChange={(e) =>
                  setFormData({ ...formData, biography: e.target.value })
                }
                placeholder="Write a detailed biography about the actor's career, achievements, and background..."
                rows={4}
                className="w-full px-4 py-3 glass-effect bg-gray-900/50 border border-amber-500/30 rounded-xl text-white placeholder-gray-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/30 transition-all duration-300 resize-none"
                required
              />
            </div>
          </div>

          {/* Enhanced Action Buttons */}
          <div className="flex gap-4 pt-6 border-t border-gray-600/30">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-4 text-lg rounded-xl shadow-2xl hover:shadow-red-500/30 transition-all duration-300 transform hover:scale-[1.02] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              {loading ? (
                <div className="relative flex items-center justify-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (
                <div className="relative flex items-center justify-center gap-3">
                  <Save className="h-5 w-5" />
                  <span>{isCreating ? "Create Actor" : "Update Actor"}</span>
                  <CheckCircle className="h-5 w-5" />
                </div>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="glass-effect border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 py-4 px-8 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <XMarkIcon className="h-5 w-5 mr-2" />
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
