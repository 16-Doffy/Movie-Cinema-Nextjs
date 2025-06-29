import Spinner from "@/components/ui/Spinner";
export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center space-y-6 max-w-sm mx-auto ">
        {/* Main loading card */}
        <div className="glass-effect border border-primary/20 rounded-2xl p-8 shadow-xl backdrop-blur-xl">
          {/* Enhanced spinner container */}
          <div className="relative mb-6">
            {/* Subtle glow effect */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full blur-xl animate-pulse"></div>
            </div>

            {/* Main spinner with icon */}
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 flex items-center justify-center">
                <Spinner />
              </div>
            </div>
          </div>

          {/* Loading text */}
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">Loading</h2>
            <p className="text-muted-foreground">
              Please wait while we prepare your content...
            </p>

            {/* Simple progress indicator */}
            <div className="flex justify-center space-x-1 mt-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"
                  style={{
                    animationDelay: `${i * 0.3}s`,
                    animationDuration: "1.2s",
                  }}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
