import Spinner from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="relative">
              <Spinner />
            </div>
          </div>
          <p className="text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text font-semibold mt-4">
            Loading movies...
          </p>
        </div>
      </div>
    </div>
  );
}
