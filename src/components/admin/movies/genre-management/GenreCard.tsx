import React, { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Edit,
  Trash2,
  Tag,
  Archive,
  Star,
} from "lucide-react";
import { Genre } from "@/api/modules/movies";

interface GenreCardProps {
  genre: Genre;
  onEdit: (genre: Genre) => void;
  onDelete: (genre: Genre, type: "soft" | "hard") => void;
}

export const GenreCard = React.memo(
  ({ genre, onEdit, onDelete }: GenreCardProps) => {
    const handleEdit = useCallback(() => onEdit(genre), [genre, onEdit]);
    const handleSoftDelete = useCallback(
      () => onDelete(genre, "soft"),
      [genre, onDelete]
    );
    const handleHardDelete = useCallback(
      () => onDelete(genre, "hard"),
      [genre, onDelete]
    );

    return (
      <Card
        className={`group relative overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:scale-[1.02] animate-slide-up ${
          genre.is_deleted
            ? "glass-effect bg-gradient-to-br from-gray-600/20 to-gray-700/20 border-gray-500/30 hover:border-gray-400/50 shadow-lg shadow-gray-500/10"
            : "glass-effect bg-gradient-to-br from-purple-500/10 to-indigo-600/10 border-purple-500/30 hover:border-purple-400/60 shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20"
        }`}
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div
            className={`absolute inset-0 bg-gradient-to-br ${
              genre.is_deleted
                ? "from-gray-500/5 to-gray-600/5"
                : "from-purple-500/5 to-indigo-600/5"
            } animate-pulse`}
          />
        </div>

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 flex-1">
              <div
                className={`p-3 rounded-xl shadow-lg transition-all duration-300 group-hover:scale-110 ${
                  genre.is_deleted
                    ? "bg-gradient-to-br from-gray-500/25 to-gray-600/25 border border-gray-500/40"
                    : "bg-gradient-to-br from-purple-500/25 to-indigo-600/25 border border-purple-500/40"
                }`}
              >
                <Tag
                  className={`h-5 w-5 ${
                    genre.is_deleted ? "text-gray-400" : "text-purple-400"
                  }`}
                />
              </div>
              <div className="flex-1">
                <h4
                  className={`font-bold text-lg leading-tight transition-colors duration-300 ${
                    genre.is_deleted
                      ? "text-gray-300 group-hover:text-gray-200"
                      : "text-white group-hover:text-purple-200"
                  }`}
                >
                  {genre.genre_name}
                </h4>
                <p
                  className={`text-sm mt-1 ${
                    genre.is_deleted ? "text-gray-500" : "text-gray-400"
                  }`}
                >
                  Genre ID: {genre.id}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className={`font-bold text-xs px-3 py-1 border-2 rounded-lg shadow-lg transition-all duration-300 ${
                genre.is_deleted
                  ? "bg-gradient-to-r from-gray-600/80 to-gray-700/80 text-gray-100 border-gray-500/60 shadow-gray-500/25"
                  : "bg-gradient-to-r from-purple-600/80 to-indigo-700/80 text-purple-100 border-purple-500/60 shadow-purple-500/25"
              }`}
            >
              {genre.is_deleted ? (
                <div className="flex items-center gap-1">
                  <Archive className="h-3 w-3" />
                  Archived
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  Active
                </div>
              )}
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={handleEdit}
              className="flex-1 bg-gradient-to-r from-indigo-600/80 to-purple-600/80 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold border-0 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 transform hover:scale-105"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>

            {!genre.is_deleted ? (
              <Button
                size="sm"
                onClick={handleSoftDelete}
                variant="outline"
                className="bg-gradient-to-r from-amber-600/20 to-orange-600/20 border-amber-500/40 text-amber-400 hover:bg-gradient-to-r hover:from-amber-600/30 hover:to-orange-600/30 hover:border-amber-400/60 hover:text-amber-300 transition-all duration-300 px-4 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20"
                title="Archive Genre"
              >
                <Archive className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleHardDelete}
                variant="outline"
                className="bg-gradient-to-r from-red-600/20 to-red-700/20 border-red-500/40 text-red-400 hover:bg-gradient-to-r hover:from-red-600/30 hover:to-red-700/30 hover:border-red-400/60 hover:text-red-300 transition-all duration-300 px-4 shadow-lg shadow-red-500/10 hover:shadow-red-500/20"
                title="Delete Permanently"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }
);

GenreCard.displayName = "GenreCard"; 