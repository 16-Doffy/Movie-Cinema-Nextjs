import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, X as XMarkIcon } from "lucide-react";

interface VersionErrorAlertProps {
  error: string | null;
  onDismiss: () => void;
}

export function VersionErrorAlert({ error, onDismiss }: VersionErrorAlertProps) {
  if (!error) return null;

  return (
    <Card className="glass-effect bg-gradient-to-r from-red-500/15 to-red-600/15 border-red-500/30 backdrop-blur-sm shadow-lg shadow-red-500/10 animate-slide-up">
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-500/25 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-red-200 mb-1">
              Error Occurred
            </h4>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
          <Button
            onClick={onDismiss}
            variant="outline"
            size="sm"
            className="border-red-500/50 text-red-400 hover:bg-red-500/20 hover:text-red-300 hover:border-red-400/70 transition-all duration-300"
          >
            <XMarkIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
} 