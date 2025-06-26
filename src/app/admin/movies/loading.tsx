import Spinner from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Spinner />
          <p className="text-gray-400 mt-4">Loading movies...</p>
        </div>
      </div>
    </div>
  );
} 