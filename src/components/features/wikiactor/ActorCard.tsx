"use client";

import { FC } from "react";
import { useRouter } from "next/navigation";
import { Actor } from "@/api/modules/actors";
import {
  getActorDisplayName,
  calculateAge,
  getGenderInfo,
  getNationalityFlag,
} from "@/utils/actorUtils";
import { slugify } from "@/utils/slugify";
import { handleImageError } from "@/utils/imageUtils";
interface ActorCardProps {
  actor: Actor;
}

export const ActorCard: FC<ActorCardProps> = ({ actor }) => {
  const router = useRouter();
  const age = calculateAge(actor.date_of_birth);
  const genderInfo = getGenderInfo(actor.gender);
  const nationalityFlag = getNationalityFlag(actor.nationality);
  const displayName = getActorDisplayName(actor);

  const handleClick = () => {
    const slug = slugify(actor.name);
    router.push(`/actorwiki/${slug}`);
  };

  return (
    <div
      className="bg-zinc-800 rounded-lg shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105 hover:shadow-lg"
      onClick={handleClick}
    >
      <div className="relative h-64 w-full">
        <img
          src={actor.profile_image || "/default-avatar.png"}
          alt={actor.name}
          className="w-full h-full object-cover"
          onError={handleImageError}
        />
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg text-white mb-1 line-clamp-1">
          {displayName}
        </h3>
        <div className="flex justify-between items-center text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <span>{nationalityFlag}</span>
            <span>{actor.nationality}</span>
          </span>
          <span>{age} years old</span>
        </div>
        <div className="mt-2 flex items-center">
          <span
            className={`px-2 py-1 rounded-full text-xs border ${genderInfo.color}`}
          >
            <span className="mr-1">{genderInfo.icon}</span>
            {genderInfo.label}
          </span>
        </div>
      </div>
    </div>
  );
};
