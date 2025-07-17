"use client";

import { FC } from "react";
import { X, Calendar, MapPin, User } from "lucide-react";
import { Actor } from "@/api/modules/actors";
import {
  calculateAge,
  formatDate,
  getGenderInfo,
  getNationalityFlag,
  getActorDisplayName,
} from "@/utils/actorUtils";
import { handleImageError } from "@/utils/imageUtils";

interface ActorDetailProps {
  actor: Actor;
  onClose: () => void;
}

export const ActorDetail: FC<ActorDetailProps> = ({ actor, onClose }) => {
  const age = calculateAge(actor.date_of_birth);
  const genderInfo = getGenderInfo(actor.gender);
  const nationalityFlag = getNationalityFlag(actor.nationality);
  const displayName = getActorDisplayName(actor);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto text-white">
        <div className="sticky top-0 bg-zinc-900 border-b border-zinc-700 p-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Actor's Information</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} className="text-white" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="relative aspect-[3/4] w-full max-w-sm mx-auto">
                <img
                  src={actor.profile_image || "/default-avatar.png"}
                  alt={actor.name}
                  className="object-cover rounded-lg w-full h-full"
                  onError={handleImageError}
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <h1 className="text-3xl font-bold mb-2">{displayName}</h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <User className="text-gray-400" size={20} />
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs border ${genderInfo.color}`}
                  >
                    <span className="mr-1">{genderInfo.icon}</span>
                    {genderInfo.label}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="text-gray-400" size={20} />
                  <span className="text-gray-200">
                    {formatDate(actor.date_of_birth)} ({age} years old)
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <MapPin className="text-gray-400" size={20} />
                  <span className="text-gray-200 flex items-center gap-1">
                    <span>{nationalityFlag}</span>
                    <span>{actor.nationality}</span>
                  </span>
                </div>
              </div>

              {actor.biography && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Biography</h3>
                  <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {actor.biography}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
