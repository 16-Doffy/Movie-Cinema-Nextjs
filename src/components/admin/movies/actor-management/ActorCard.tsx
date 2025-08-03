import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Edit,
  Trash2,
  Eye,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  RotateCcw,
} from "lucide-react";
import { Actor } from "@/api/modules/movies";
import { formatDate } from "@/lib/utils";
import {
  getGenderInfo,
  getNationalityFlag,
  calculateAge,
} from "../../../../utils/actorUtils";
import Image from "next/image";

interface ActorCardProps {
  actor: Actor;
  index: number;
  onEdit: (actor: Actor) => void;
  onDelete: (actor: Actor, type: "soft" | "hard") => void;
  onView: (actor: Actor) => void;
  onRestore?: (actor: Actor) => void;
}

export function ActorCard({
  actor,
  index,
  onEdit,
  onDelete,
  onView,
  onRestore,
}: ActorCardProps) {
  const genderInfo = getGenderInfo(actor.gender || "");
  const nationalityFlag = getNationalityFlag(actor.nationality || "");
  const age = actor.date_of_birth ? calculateAge(actor.date_of_birth) : null;

  return (
    <Card
      className={`glass-effect border backdrop-blur-xl hover:scale-105 transition-all duration-500 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl animate-slide-up ${
        actor.is_deleted
          ? "border-orange-500/30 opacity-70 hover:opacity-90"
          : "border-gray-700/50 hover:border-red-500/40 hover:shadow-red-500/20"
      }`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="relative">
        {/* Enhanced Actor Image */}
        <div className="relative w-full h-64 bg-gradient-to-br from-gray-700/50 to-gray-800/50 overflow-hidden">
          {actor.profile_image && (
            <Image
              src={actor.profile_image}
              alt={`${actor.name} profile`}
              width={361}
              height={269}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Enhanced Status Badges - MovieList Theme */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <Badge
              className={
                actor.is_deleted
                  ? "bg-gradient-to-r from-orange-500/80 to-amber-600/80 text-orange-100 border-orange-400/60 shadow-lg shadow-orange-500/25"
                  : "bg-gradient-to-r from-emerald-500/80 to-green-600/80 text-emerald-100 border-emerald-400/60 shadow-lg shadow-emerald-500/25"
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
            {!actor.is_deleted && (
              <Badge className="bg-gradient-to-r from-red-500/80 to-rose-600/80 text-red-100 border-red-400/60 shadow-lg shadow-red-500/25">
                <Star className="h-3 w-3 mr-1" />
                Featured
              </Badge>
            )}
          </div>

          {/* Gender and Nationality Badges */}
          <div className="absolute bottom-3 left-3 flex gap-2">
            {actor.gender && (
              <Badge className={`${genderInfo.color} shadow-lg`}>
                <span className="mr-1">{genderInfo.icon}</span>
                {genderInfo.label}
              </Badge>
            )}
            {actor.nationality && (
              <Badge className="bg-gradient-to-r from-blue-500/20 to-cyan-600/20 text-blue-300 border-blue-500/40 shadow-lg">
                <span className="mr-1">{nationalityFlag}</span>
                {actor.nationality}
              </Badge>
            )}
          </div>
        </div>

        {/* Enhanced Actor Info */}
        <div className="p-6 space-y-4">
          <div>
            <h3
              className="font-bold text-xl text-white mb-2 truncate group-hover:text-red-300 transition-colors"
              title={actor.name}
            >
              {actor.name}
            </h3>
            {actor.stage_name && (
              <p
                className="text-gray-400 text-sm truncate mb-2"
                title={actor.stage_name}
              >
                <span className="text-purple-400">Stage:</span>{" "}
                {actor.stage_name}
              </p>
            )}

            <div className="flex items-center gap-4 text-sm">
              {age && (
                <div className="flex items-center gap-1 text-gray-400">
                  <Calendar className="h-3 w-3" />
                  <span>{age} years old</span>
                </div>
              )}
              {actor.date_of_birth && (
                <div className="flex items-center gap-1 text-gray-400">
                  <Clock className="h-3 w-3" />
                  <span>{formatDate(actor.date_of_birth)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Biography Preview */}
          {actor.biography && (
            <div className="glass-effect p-3 rounded-lg border border-gray-600/30 bg-gradient-to-r from-gray-800/20 to-gray-900/20">
              <p className="text-gray-300 text-xs leading-relaxed line-clamp-3">
                {actor.biography}
              </p>
            </div>
          )}

          {/* Enhanced Action Buttons - MovieList Theme */}
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onView(actor)}
              className="flex-1 glass-effect border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:text-blue-300 hover:border-blue-400/70 transition-all duration-300 font-semibold"
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            {!actor.is_deleted && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit(actor)}
                className="flex-1 glass-effect border-emerald-600/50 text-emerald-400 hover:bg-emerald-600/20 hover:text-emerald-300 hover:border-emerald-400/70 transition-all duration-300 font-semibold"
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            {actor.is_deleted ? (
              <div className="flex gap-2">
                {onRestore && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRestore(actor)}
                    className="glass-effect border-green-600/50 text-green-400 hover:bg-green-600/20 hover:text-green-300 hover:border-green-400/70 transition-all duration-300 font-semibold"
                    title="Restore Actor"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDelete(actor, "hard")}
                  className="glass-effect border-red-600/50 text-red-400 hover:bg-red-600/20 hover:text-red-300 hover:border-red-400/70 transition-all duration-300 font-semibold"
                  title="Delete Permanently"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDelete(actor, "soft")}
                className="glass-effect border-red-600/50 text-red-400 hover:bg-red-600/20 hover:text-red-300 hover:border-red-400/70 transition-all duration-300 font-semibold"
                title="Archive Actor"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
