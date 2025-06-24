import { Monitor } from "lucide-react";

export function ScreenDisplay() {
  return (
    <div className="w-full flex flex-col items-center mb-12 mt-4">
      <div className="w-2/3 h-2 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full mb-4"></div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Monitor className="w-4 h-4" />
        <span>Screen</span>
      </div>
    </div>
  );
}