import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

interface CoupleSeatWarningModalProps {
  isOpen: boolean;
  selectedCount: number;
  onCorrect: () => void;
}

export default function CoupleSeatWarningModal({
  isOpen,
  selectedCount,
  onCorrect,
}: CoupleSeatWarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-3xl z-[200] flex items-center justify-center p-4 animate-fade-in">
      <Card className="w-full max-w-2xl mx-auto relative overflow-hidden glass-effect border border-amber-400/50 shadow-2xl shadow-amber-500/25 animate-scale-in">
        {/* Decorative background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        </div>

        {/* Header with enhanced gradient and glow effect */}
        <CardHeader className="relative bg-gradient-to-r from-amber-500/25 via-amber-600/20 to-orange-500/25 border-b border-amber-400/40">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent animate-pulse"></div>
          <CardTitle className="relative flex items-center gap-4 text-xl">
            <div className="relative p-3 rounded-xl bg-gradient-to-br from-amber-500/40 to-orange-500/30 border border-amber-400/50 shadow-lg shadow-amber-500/30">
              <AlertCircle className="h-7 w-7 text-amber-200 animate-pulse" />
              <div className="absolute inset-0 rounded-xl bg-amber-400/20 animate-ping"></div>
            </div>
            <div className="flex-1">
              <h3 className="text-amber-100 font-bold text-2xl mb-1">
                Couple Seat Selection Error
              </h3>
              <p className="text-amber-200/80 font-medium">
                Please adjust your seat selection to create valid couple pairs
              </p>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative py-8 px-8">
          <div className="space-y-8">
            {/* Enhanced visual counter with better styling */}

            {/* Enhanced error and solution sections */}
            <div className="grid gap-6">
              {/* Error section with improved styling */}
              <div className=" p-6 rounded-xl bg-gradient-to-br from-amber-500/30 via-orange-500/25 to-red-500/20 border-2 border-amber-400/40 shadow-xl shadow-amber-500/20 relative overflow-hidden">
                <div className="flex items-start gap-4">
                  <div className="text-6xl animate-bounce">💕</div>
                  <div className="flex-1">
                    <h4 className="font-bold text-red-200 text-lg mb-3">
                      Invalid Selection Detected
                    </h4>
                    <p className="text-red-100/90 leading-relaxed">
                      Couple seats must be created in{" "}
                      <span className="font-bold text-red-200 bg-red-500/20 px-2 py-1 rounded">
                        pairs of 2
                      </span>
                      . You have currently selected{" "}
                      <span className="font-bold text-red-200 bg-red-500/20 px-2 py-1 rounded">
                        {selectedCount}
                      </span>{" "}
                      seat{selectedCount !== 1 ? "s" : ""}, which cannot form
                      complete pairs.
                    </p>
                  </div>
                </div>
              </div>

              {/* Solution section with enhanced styling */}
              <div className="relative p-6 rounded-xl bg-gradient-to-br from-blue-500/15 to-cyan-500/10 border-2 border-blue-400/30 shadow-lg overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-blue-500/20 border border-blue-400/40">
                    <span className="text-2xl">💡</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-blue-200 text-lg mb-3">
                      How to Fix This
                    </h4>
                    <div className="space-y-3">
                      <p className="text-blue-100/90 leading-relaxed">
                        Select an{" "}
                        <span className="font-bold text-blue-200 bg-blue-500/20 px-2 py-1 rounded">
                          even number
                        </span>{" "}
                        of adjacent horizontal seats to create couple pairs.
                      </p>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-400/20">
                        <span className="text-sm text-blue-200">
                          <strong>Example:</strong> Select 2, 4, or 6 adjacent
                          seats
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button
                onClick={onCorrect}
                className="flex-1 h-14 bg-gradient-to-r from-amber-600 via-amber-500 to-orange-600 hover:from-amber-700 hover:via-amber-600 hover:to-orange-700 shadow-xl shadow-amber-500/40 text-amber-950 text-lg font-bold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-amber-500/50 border border-amber-400/30"
              >
                <div className="flex items-center gap-3">
                  Remove Invalid Seats
                </div>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
