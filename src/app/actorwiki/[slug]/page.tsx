"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useActorDetail } from "@/hooks/features/useActorWiki";
import { useActors } from "@/hooks/features/useActorWiki";
import { LoadingSpinner } from "@/components/features/wikiactor/LoadingSpinner";
import { ErrorMessage } from "@/components/features/wikiactor/ErrorMessage";
import { Calendar, MapPin, User, Star, Award } from "lucide-react";
import { calculateAge, formatDate } from "@/utils/dateUtils";
import { slugify } from "@/utils/slugify";
import { Actor } from "@/api/modules/actors"; // ✅ đúng import

export default function ActorDetailPage() {
  const { slug } = useParams();
  const { actors } = useActors(); // ✅ lấy danh sách actors từ state
  const { actor, fetchActor, loading, error } = useActorDetail();
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    if (!slug || !Array.isArray(actors) || actors.length === 0 || resolved) return;

    const found = actors.find((a: Actor) => slugify(a.name) === slug);
    if (found) {
      fetchActor(found.id);
      setResolved(true);
    }
  }, [slug, actors, fetchActor, resolved]);

  if (loading) return <LoadingSpinner />;
  if (error || !actor) return <ErrorMessage message={error || "Actor not found."} />;

  const age = calculateAge(actor.date_of_birth?.toISOString?.() ?? String(actor.date_of_birth));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      <div className="relative bg-gradient-to-r from-purple-900/20 to-blue-900/20 backdrop-blur-sm">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl bg-black flex items-center justify-center">
                  <img
                    src={actor.profile_image || "/default-avatar.png"}
                    alt={actor.name}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/default-avatar.png";
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-3">
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  {actor.name}
                </h1>
                {actor.stage_name && (
                  <div className="flex items-center space-x-2">
                    <Star className="text-yellow-400" size={20} />
                    <p className="text-xl text-gray-300">
                      Stage Name:{" "}
                      <span className="text-yellow-400 font-medium">{actor.stage_name}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4">
                <DetailCard
                  icon={<User className="text-purple-400" size={20} />}
                  title="Gender"
                  value={
                    actor.gender === "male"
                      ? "Male"
                      : actor.gender === "female"
                      ? "Female"
                      : "Other"
                  }
                  color="purple"
                />
                <DetailCard
                  icon={<Calendar className="text-blue-400" size={20} />}
                  title="Date of Birth"
                  value={`${formatDate(actor.date_of_birth?.toISOString?.() ?? String(actor.date_of_birth))} (${age} years old)`}
                  color="blue"
                />
                <DetailCard
                  icon={<MapPin className="text-green-400" size={20} />}
                  title="Nationality"
                  value={actor.nationality}
                  color="green"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {actor.biography && (
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/30">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Award className="text-orange-400" size={24} />
              </div>
              <h2 className="text-2xl font-bold text-white">Biography</h2>
            </div>
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
                {actor.biography}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ Card nhỏ cho từng thuộc tính
import React from "react";

const DetailCard = ({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  color: string;
}) => (
  <div
    className={`bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50 hover:border-${color}-500/50 transition-all duration-300`}
  >
    <div className="flex items-center space-x-3">
      <div className={`p-2 bg-${color}-500/20 rounded-lg`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-white font-medium">{value}</p>
      </div>
    </div>
  </div>
);
