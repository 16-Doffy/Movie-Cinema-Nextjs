"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useActorDetail } from "@/hooks/features/useActorWiki";
import { useActors } from "@/hooks/features/useActorWiki";
import { LoadingSpinner } from "@/components/features/wikiactor/LoadingSpinner";
import { ErrorMessage } from "@/components/features/wikiactor/ErrorMessage";
import { Calendar, MapPin, User, Star, Award, ChevronLeft } from "lucide-react";
import { calculateAge, formatDate } from "@/utils/dateUtils";
import { slugify } from "@/utils/slugify";
import { Actor } from "@/api/modules/actors";

export default function ActorDetailPage() {
  const { slug } = useParams();
  const { actors } = useActors();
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
      {/* Enhanced Hero Section */}
      <div className="relative bg-gradient-to-r from-red-900/30 via-black/80 to-red-900/30 backdrop-blur-xl">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] bg-[length:20px_20px]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/60"></div>
        
        <div className="relative max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-8 sm:py-12 lg:py-16">
          {/* Enhanced Back Button */}
          <button 
            onClick={() => window.history.back()}
            className="mb-6 sm:mb-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 group"
          >
            <div className="p-2 sm:p-3 rounded-lg bg-black/30 backdrop-blur-sm border border-red-500/20 group-hover:border-red-500/40 transition-all duration-300">
              <ChevronLeft size={18} className="sm:w-5 sm:h-5" />
            </div>
            <span className="text-sm sm:text-base">Back to WikiActor</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-12">
            {/* Enhanced Profile Image */}
            <div className="lg:col-span-2 order-1 lg:order-1">
              <div className="relative group max-w-md mx-auto lg:max-w-none">
                <div className="absolute -inset-1 sm:-inset-2 bg-gradient-to-r from-red-500 via-red-600 to-red-700 rounded-2xl sm:rounded-3xl blur-lg opacity-60 group-hover:opacity-80 transition duration-500"></div>
                <div className="relative aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-red-500/20">
                  <img
                    src={actor.profile_image || "/default-avatar.png"}
                    alt={actor.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/default-avatar.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
                
                {/* Enhanced Floating Stats */}
                <div className="absolute -bottom-4 sm:-bottom-6 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-xl rounded-xl sm:rounded-2xl px-4 sm:px-6 py-2 sm:py-3 border border-red-500/30 mx-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="text-center">
                      <div className="text-red-400 font-bold text-base sm:text-lg">{age}</div>
                      <div className="text-xs text-gray-400">Years Old</div>
                    </div>
                    <div className="w-px h-6 sm:h-8 bg-gray-600"></div>
                    <div className="text-center">
                      <div className="text-red-400 font-bold text-base sm:text-lg">★</div>
                      <div className="text-xs text-gray-400">Featured</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Actor Info */}
            <div className="lg:col-span-3 space-y-6 sm:space-y-8 order-2 lg:order-2 lg:pt-0 xl:pt-8 mt-8 lg:mt-0">
              <div className="space-y-3 sm:space-y-4 text-center lg:text-left">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold bg-gradient-to-r from-red-400 via-white to-red-400 bg-clip-text text-transparent leading-tight px-4 lg:px-0">
                  {actor.name}
                </h1>
                {actor.stage_name && (
                  <div className="flex items-center space-x-3 bg-black/30 backdrop-blur-sm rounded-xl px-4 py-3 border border-red-500/20 w-fit mx-auto lg:mx-0">
                    <Star className="text-yellow-400" size={20} />
                    <div>
                      <p className="text-xs sm:text-sm text-gray-400">Stage Name</p>
                      <p className="text-lg sm:text-xl text-yellow-400 font-semibold">{actor.stage_name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-4 lg:px-0">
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
                  value={formatDate(actor.date_of_birth?.toISOString?.() ?? String(actor.date_of_birth))}
                  subtitle={`${age} years old`}
                  color="blue"
                />
                <DetailCard
                  icon={<MapPin className="text-green-400" size={20} />}
                  title="Nationality"
                  value={actor.nationality}
                  color="green"
                />
                <DetailCard
                  icon={<Award className="text-orange-400" size={20} />}
                  title="Status"
                  value="Active Actor"
                  subtitle="Professional"
                  color="orange"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Biography Section */}
      {actor.biography && (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-12 sm:py-16">
          <div className="relative bg-gradient-to-br from-black/60 via-red-900/10 to-black/60 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 border border-red-500/20 shadow-2xl">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.02)_1px,transparent_0)] bg-[length:20px_20px] sm:bg-[length:30px_30px] rounded-2xl sm:rounded-3xl"></div>
            
            <div className="relative">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-6 sm:mb-8 text-center sm:text-left">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-xl border border-red-500/30 w-fit mx-auto sm:mx-0">
                  <Award className="text-red-400" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-red-400 to-white bg-clip-text text-transparent">Biography</h2>
                  <p className="text-gray-400 mt-1 text-sm sm:text-base">Learn more about {actor.name}</p>
                </div>
              </div>
              
              <div className="prose prose-invert max-w-none">
                <div className="bg-black/30 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-red-500/10">
                  <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-base sm:text-lg font-light">
                    {actor.biography}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Enhanced Back to Top Button */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 pb-6 sm:pb-8">
        <div className="text-center">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg sm:rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-lg shadow-red-500/25 border border-red-500/30 text-sm sm:text-base"
          >
            Back to Top
          </button>
        </div>
      </div>
    </div>
  );
}

import React from "react";

const DetailCard = ({
  icon,
  title,
  value,
  subtitle,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle?: string;
  color: string;
}) => (
  <div className="group relative">
    <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500/20 to-red-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
    <div className="relative bg-gradient-to-br from-black/60 to-gray-900/60 backdrop-blur-xl rounded-2xl p-6 border border-red-500/20 hover:border-red-500/40 transition-all duration-300 shadow-lg">
      <div className="flex items-start space-x-4">
        <div className={`p-3 bg-gradient-to-br from-${color}-500/20 to-${color}-600/20 rounded-xl border border-${color}-500/30 group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-400 font-medium uppercase tracking-wide">{title}</p>
          <p className="text-white font-bold text-lg mt-1">{value}</p>
          {subtitle && (
            <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  </div>
);
