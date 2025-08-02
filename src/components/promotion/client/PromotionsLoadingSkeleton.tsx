export default function PromotionsLoadingSkeleton() {
  // Create an array of 6 items for the skeleton
  const skeletonItems = Array.from({ length: 6 }, (_, index) => index);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {skeletonItems.map((item) => (
        <div 
          key={item} 
          className="glass-effect rounded-xl p-6 animate-pulse"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="h-5 bg-gray-300/30 rounded w-24"></div>
            <div className="h-5 bg-gray-300/30 rounded w-20"></div>
          </div>
          
          <div className="h-7 bg-gray-300/30 rounded w-3/4 mb-2"></div>
          
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-gray-300/30 rounded w-full"></div>
            <div className="h-4 bg-gray-300/30 rounded w-full"></div>
            <div className="h-4 bg-gray-300/30 rounded w-2/3"></div>
          </div>
          
          <div className="space-y-3 mt-6">
            <div className="h-6 bg-gray-300/30 rounded w-1/2"></div>
            <div className="h-4 bg-gray-300/30 rounded w-3/4"></div>
          </div>
        </div>
      ))}
    </div>
  );
}