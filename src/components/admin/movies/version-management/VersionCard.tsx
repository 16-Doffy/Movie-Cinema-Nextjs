import React, { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Edit,
  Trash2,
  Monitor,
  Archive,
  Star,
  Play,
  Languages,
  Eye,
  Volume2,
  RotateCcw,
} from "lucide-react";
import { Version } from "@/api/modules/movies";

interface VersionCardProps {
  version: Version;
  onEdit: (version: Version) => void;
  onDelete: (version: Version, type: "soft" | "hard") => void;
  onRestore?: (version: Version) => void;
}

export const VersionCard = React.memo(
  ({ version, onEdit, onDelete, onRestore }: VersionCardProps) => {
    const handleEdit = useCallback(() => onEdit(version), [version, onEdit]);
    const handleSoftDelete = useCallback(
      () => onDelete(version, "soft"),
      [version, onDelete]
    );
    const handleHardDelete = useCallback(
      () => onDelete(version, "hard"),
      [version, onDelete]
    );
    const handleRestore = useCallback(
      () => onRestore?.(version),
      [version, onRestore]
    );

    // Parse version name to get format and language
    const parseVersionInfo = (name: string) => {
      const parts = name.split(" - ");
      if (parts.length === 2) {
        return { format: parts[0], language: parts[1] };
      }
      // Legacy format fallback
      const knownFormats = ["2D", "3D", "IMAX", "4DX"];
      const foundFormat = knownFormats.find((f) => name.includes(f));
      return { format: foundFormat || name, language: "" };
    };

    const { format, language } = parseVersionInfo(version.name);

    // Get format specific styling
    const getFormatColors = (format: string) => {
      switch (format.toUpperCase()) {
        case "3D":
          return {
            bg: "from-blue-500/15 to-cyan-600/15",
            border: "border-blue-500/30",
            hover: "hover:border-blue-400/60 hover:shadow-blue-500/20",
            text: "text-blue-300",
            icon: "bg-blue-500/25",
            badge:
              "bg-gradient-to-r from-blue-600/80 to-cyan-700/80 text-blue-100 border-blue-500/60 shadow-lg shadow-blue-500/25",
          };
        case "IMAX":
          return {
            bg: "from-red-500/15 to-orange-600/15",
            border: "border-red-500/30",
            hover: "hover:border-red-400/60 hover:shadow-red-500/20",
            text: "text-red-300",
            icon: "bg-red-500/25",
            badge:
              "bg-gradient-to-r from-red-600/80 to-orange-700/80 text-red-100 border-red-500/60 shadow-lg shadow-red-500/25",
          };
        case "4DX":
          return {
            bg: "from-purple-500/15 to-indigo-600/15",
            border: "border-purple-500/30",
            hover: "hover:border-purple-400/60 hover:shadow-purple-500/20",
            text: "text-purple-300",
            icon: "bg-purple-500/25",
            badge:
              "bg-gradient-to-r from-purple-600/80 to-indigo-700/80 text-purple-100 border-purple-500/60 shadow-lg shadow-purple-500/25",
          };
        default: // 2D and others
          return {
            bg: "from-teal-500/15 to-cyan-600/15",
            border: "border-teal-500/30",
            hover: "hover:border-teal-400/60 hover:shadow-teal-500/20",
            text: "text-teal-300",
            icon: "bg-teal-500/25",
            badge:
              "bg-gradient-to-r from-teal-600/80 to-cyan-700/80 text-teal-100 border-teal-500/60 shadow-lg shadow-teal-500/25",
          };
      }
    };

    const colors = getFormatColors(format);

    return (
      <Card
        className={`group relative overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:scale-[1.02] animate-slide-up ${
          version.is_deleted
            ? "glass-effect bg-gradient-to-br from-gray-600/20 to-gray-700/20 border-gray-500/30 hover:border-gray-400/50 shadow-lg shadow-gray-500/10"
            : `glass-effect bg-gradient-to-br ${colors.bg} ${colors.border} ${colors.hover} shadow-lg shadow-teal-500/10`
        }`}
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div
            className={`absolute inset-0 bg-gradient-to-br ${
              version.is_deleted
                ? "from-gray-500/5 to-gray-600/5"
                : colors.bg.replace("/15", "/5")
            } animate-pulse`}
          />
        </div>

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 flex-1">
              <div
                className={`p-3 rounded-xl shadow-lg transition-all duration-300 group-hover:scale-110 ${
                  version.is_deleted
                    ? "bg-gradient-to-br from-gray-500/25 to-gray-600/25 border border-gray-500/40"
                    : `bg-gradient-to-br ${colors.icon} border border-${
                        colors.border.split("-")[1]
                      }-500/40`
                }`}
              >
                <Monitor
                  className={`h-5 w-5 ${
                    version.is_deleted ? "text-gray-400" : colors.text
                  }`}
                />
              </div>
              <div className="flex-1">
                <h4
                  className={`font-bold text-lg leading-tight transition-colors duration-300 ${
                    version.is_deleted
                      ? "text-gray-300 group-hover:text-gray-200"
                      : `text-white group-hover:${colors.text}`
                  }`}
                >
                  {format}
                </h4>
                {language && (
                  <div className="flex items-center gap-2 mt-1">
                    <Languages
                      className={`h-3 w-3 ${
                        version.is_deleted ? "text-gray-500" : colors.text
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        version.is_deleted ? "text-gray-500" : "text-gray-400"
                      }`}
                    >
                      {language}
                    </span>
                  </div>
                )}
                <p
                  className={`text-xs mt-1 ${
                    version.is_deleted ? "text-gray-600" : "text-gray-500"
                  }`}
                >
                  ID: {version.id}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className={`font-bold text-xs px-3 py-1 border-2 rounded-lg shadow-lg transition-all duration-300 ${
                version.is_deleted
                  ? "bg-gradient-to-r from-gray-600/80 to-gray-700/80 text-gray-100 border-gray-500/60 shadow-gray-500/25"
                  : colors.badge
              }`}
            >
              {version.is_deleted ? (
                <div className="flex items-center gap-1">
                  <Archive className="h-3 w-3" />
                  Archived
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <Play className="h-3 w-3" />
                  Active
                </div>
              )}
            </Badge>
          </div>

          {/* Version Details */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div
              className={`glass-effect p-2 rounded-lg border transition-all duration-300 ${
                version.is_deleted
                  ? "border-gray-600/20"
                  : `${colors.border}/20`
              }`}
            >
              <div className="flex items-center gap-2">
                <Eye
                  className={`h-3 w-3 ${
                    version.is_deleted ? "text-gray-500" : colors.text
                  }`}
                />
                <span
                  className={`text-xs font-medium ${
                    version.is_deleted ? "text-gray-500" : colors.text
                  }`}
                >
                  {format} Format
                </span>
              </div>
            </div>
            {language && (
              <div
                className={`glass-effect p-2 rounded-lg border transition-all duration-300 ${
                  version.is_deleted
                    ? "border-gray-600/20"
                    : `${colors.border}/20`
                }`}
              >
                <div className="flex items-center gap-2">
                  <Volume2
                    className={`h-3 w-3 ${
                      version.is_deleted ? "text-gray-500" : colors.text
                    }`}
                  />
                  <span
                    className={`text-xs font-medium ${
                      version.is_deleted ? "text-gray-500" : colors.text
                    }`}
                  >
                    {language}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {!version.is_deleted && (
              <Button
                size="sm"
                onClick={handleEdit}
                className={`flex-1 font-semibold border-0 shadow-lg transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-${
                  colors.text.split("-")[1]
                }-600/80 to-${
                  colors.text.split("-")[1]
                }-700/80 hover:from-${
                  colors.text.split("-")[1]
                }-600 hover:to-${
                  colors.text.split("-")[1]
                }-700 text-white shadow-${
                  colors.text.split("-")[1]
                }-500/20 hover:shadow-${colors.text.split("-")[1]}-500/30`}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}

            {!version.is_deleted ? (
              <Button
                size="sm"
                onClick={handleSoftDelete}
                variant="outline"
                className="bg-gradient-to-r from-amber-600/20 to-orange-600/20 border-amber-500/40 text-amber-400 hover:bg-gradient-to-r hover:from-amber-600/30 hover:to-orange-600/30 hover:border-amber-400/60 hover:text-amber-300 transition-all duration-300 px-4 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20"
                title="Archive Version"
              >
                <Archive className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex gap-2">
                {onRestore && (
                  <Button
                    size="sm"
                    onClick={handleRestore}
                    variant="outline"
                    className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-green-500/40 text-green-400 hover:bg-gradient-to-r hover:from-green-600/30 hover:to-emerald-600/30 hover:border-green-400/60 hover:text-green-300 transition-all duration-300 px-4 shadow-lg shadow-green-500/10 hover:shadow-green-500/20"
                    title="Restore Version"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={handleHardDelete}
                  variant="outline"
                  className="bg-gradient-to-r from-red-600/20 to-red-700/20 border-red-500/40 text-red-400 hover:bg-gradient-to-r hover:from-red-600/30 hover:to-red-700/30 hover:border-red-400/60 hover:text-red-300 transition-all duration-300 px-4 shadow-lg shadow-red-500/10 hover:shadow-red-500/20"
                  title="Delete Permanently"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  }
);

VersionCard.displayName = "VersionCard"; 