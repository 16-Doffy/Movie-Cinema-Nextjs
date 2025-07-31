"use client";

import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Tag, Users, Monitor, Film } from "lucide-react";

interface FloatingActionButtonProps {
  activeTab: "movies" | "genres" | "actors" | "versions";
  onCreateClick: () => void;
}

const getTabConfig = (tab: "movies" | "genres" | "actors" | "versions") => {
  switch (tab) {
    case "movies":
      return {
        icon: Film,
        label: "Add New Movie",
        ariaLabel: "Add new movie",
        gradient: "from-primary to-primary/80",
        hoverGradient: "from-primary/90 to-primary/70",
        shadowColor: "shadow-primary/30",
        hoverShadowColor: "shadow-primary/50",
        focusRingColor: "focus:ring-primary/50",
        pulseGradient: "from-primary to-primary/80",
      };
    case "genres":
      return {
        icon: Tag,
        label: "Add New Genre",
        ariaLabel: "Add new genre",
        gradient: "from-purple-600 to-indigo-600",
        hoverGradient: "from-purple-700 to-indigo-700",
        shadowColor: "shadow-purple-500/25",
        hoverShadowColor: "shadow-purple-500/40",
        focusRingColor: "focus:ring-purple-500/50",
        pulseGradient: "from-purple-600 to-indigo-600",
      };
    case "actors":
      return {
        icon: Users,
        label: "Add New Actor",
        ariaLabel: "Add new actor",
        gradient: "from-red-600 to-rose-600",
        hoverGradient: "from-red-700 to-rose-700",
        shadowColor: "shadow-red-500/25",
        hoverShadowColor: "shadow-red-500/40",
        focusRingColor: "focus:ring-red-500/50",
        pulseGradient: "from-red-600 to-rose-600",
      };
    case "versions":
      return {
        icon: Monitor,
        label: "Add New Version",
        ariaLabel: "Add new version",
        gradient: "from-teal-600 to-cyan-600",
        hoverGradient: "from-teal-700 to-cyan-700",
        shadowColor: "shadow-teal-500/25",
        hoverShadowColor: "shadow-teal-500/40",
        focusRingColor: "focus:ring-teal-500/50",
        pulseGradient: "from-teal-600 to-cyan-600",
      };
  }
};

export const FloatingActionButton = memo(
  ({ activeTab, onCreateClick }: FloatingActionButtonProps) => {
    const config = getTabConfig(activeTab);
    const Icon = config.icon;

    return (
      <div className="fixed bottom-8 right-8 z-[9999]">
        <div className="relative group">
          <Button
            onClick={onCreateClick}
            type="button"
            className={`w-16 h-16 rounded-full text-white shadow-2xl border-2 border-white/20 backdrop-blur-xl transition-all duration-300 hover:scale-110 relative z-10 cursor-pointer bg-gradient-to-r ${config.gradient} hover:${config.hoverGradient} ${config.shadowColor} hover:${config.hoverShadowColor} focus:outline-none focus:ring-4 ${config.focusRingColor} focus:ring-offset-2 focus:ring-offset-background`}
            style={{ pointerEvents: "auto" }}
            aria-label={config.ariaLabel}
            title={config.label}
          >
            <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 pointer-events-none" />
          </Button>
          {/* Tooltip */}
          <div
            className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
            role="tooltip"
            aria-hidden="true"
          >
            <div className="bg-background/90 backdrop-blur-xl border border-border/50 text-foreground text-sm px-3 py-2 rounded-lg shadow-xl whitespace-nowrap">
              {config.label}
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-background/90"></div>
            </div>
          </div>
          {/* Pulse effect - behind button */}
          <div
            className={`absolute inset-0 rounded-full opacity-20 animate-ping -z-10 bg-gradient-to-r ${config.pulseGradient}`}
          ></div>
        </div>
      </div>
    );
  }
);

FloatingActionButton.displayName = "FloatingActionButton";
