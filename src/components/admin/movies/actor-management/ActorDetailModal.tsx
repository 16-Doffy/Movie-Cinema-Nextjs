import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  X as XMarkIcon,
  User,
  Calendar,
  Globe,
  Info,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Actor } from "@/api/modules/movies";
import { formatDate } from "@/lib/utils";
import {
  getGenderInfo,
  getNationalityFlag,
  calculateAge,
} from "../../../../utils/actorUtils";
import Image from "next/image";

interface ActorDetailModalProps {
  actor: Actor | null;
  onClose: () => void;
}

export function ActorDetailModal({ actor, onClose }: ActorDetailModalProps) {
  if (!actor) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <Card className="glass-effect border border-blue-500/30 backdrop-blur-xl shadow-2xl shadow-blue-500/20 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto rounded-2xl">
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 shadow-lg">
                <User className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-blue-300">
                  Actor Profile
                </h2>
                <p className="text-blue-200/80">
                  Detailed information and biography
                </p>
              </div>
            </div>

            {/* Close Button */}
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="p-2 rounded-xl glass-effect border border-blue-500/30 text-blue-300 hover:bg-blue-500/20 hover:text-white transition-all duration-300"
            >
              <XMarkIcon className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Enhanced Actor Image */}
            <div className="relative w-full h-80 rounded-2xl overflow-hidden glass-effect border border-blue-500/30 shadow-xl">
              {actor.profile_image ? (
                <Image
                  src={actor.profile_image}
                  alt={`${actor.name} profile`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  <div className="text-center">
                    <User className="h-16 w-16 text-gray-500 mx-auto mb-2" />
                  </div>
                  <p className="text-gray-400 text-sm">No photo available</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <Badge
                  className={
                    actor.is_deleted
                      ? "bg-gradient-to-r from-orange-500/80 to-amber-600/80 text-orange-100 border-orange-400/60 shadow-lg"
                      : "bg-gradient-to-r from-emerald-500/80 to-green-600/80 text-emerald-100 border-emerald-400/60 shadow-lg"
                  }
                >
                  {actor.is_deleted ? (
                    <div className="flex items-center gap-1">
                      <XCircle className="h-3 w-3" />
                      Archived
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Active
                    </div>
                  )}
                </Badge>

                {actor.gender && (
                  <Badge
                    className={getGenderInfo(actor.gender).color + " shadow-lg"}
                  >
                    <span className="mr-1">
                      {getGenderInfo(actor.gender).icon}
                    </span>
                    {getGenderInfo(actor.gender).label}
                  </Badge>
                )}
              </div>

              <div className="absolute bottom-4 left-4">
                <h3 className="text-2xl font-bold text-white mb-1">
                  {actor.name}
                </h3>
                {actor.stage_name && (
                  <p className="text-blue-200 font-medium">
                    Stage: {actor.stage_name}
                  </p>
                )}
              </div>
            </div>

            {/* Personal Details Only - Removed Career Status */}
            <div className="glass-effect p-6 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-green-600/5">
              <h4 className="text-emerald-300 font-bold text-lg mb-4 flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {actor.nationality && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-4 w-4 text-emerald-400" />
                    <div>
                      <span className="text-gray-400 text-sm">Nationality</span>
                      <p className="text-white font-medium flex items-center gap-2">
                        <span>{getNationalityFlag(actor.nationality)}</span>
                        {actor.nationality}
                      </p>
                    </div>
                  </div>
                )}
                {actor.date_of_birth && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-emerald-400" />
                    <div>
                      <span className="text-gray-400 text-sm">
                        Date of Birth
                      </span>
                      <p className="text-white font-medium">
                        {formatDate(actor.date_of_birth)}
                        <span className="text-gray-400 ml-2">
                          ({calculateAge(actor.date_of_birth)} years old)
                        </span>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Biography */}
            {actor.biography && (
              <div className="glass-effect p-6 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-600/5">
                <h4 className="text-amber-300 font-bold text-lg mb-4 flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Professional Biography
                </h4>
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {actor.biography}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
