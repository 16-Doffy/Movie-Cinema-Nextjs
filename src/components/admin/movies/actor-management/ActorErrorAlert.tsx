import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, XCircle } from "lucide-react";

interface ActorErrorAlertProps {
  error: string | null;
  onDismiss: () => void;
}

export function ActorErrorAlert({ error, onDismiss }: ActorErrorAlertProps) {
  if (!error) return null;

  return (
    <Card className="glass-effect bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/40 p-6 backdrop-blur-xl shadow-xl shadow-red-500/20 animate-slide-up rounded-2xl">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-red-500/25 rounded-xl shadow-lg">
          <AlertTriangle className="h-6 w-6 text-red-400" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-red-200 text-lg mb-1">
            Operation Failed
          </h4>
          <p className="text-red-300">{error}</p>
        </div>
        <Button
          variant="outline"
          onClick={onDismiss}
          className="border-red-500/50 text-red-400 hover:bg-red-500/20 hover:text-red-300 hover:border-red-400/70 transition-all duration-300"
        >
          <XCircle className="h-4 w-4 mr-2" />
          Dismiss
        </Button>
      </div>
    </Card>
  );
} 