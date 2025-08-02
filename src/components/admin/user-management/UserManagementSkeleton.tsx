export default function UserManagementSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
        <div className="relative p-8 md:p-12">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-8 w-64 bg-primary/20 rounded-lg"></div>
              <div className="h-4 w-96 bg-primary/10 rounded"></div>
            </div>
            <div className="flex gap-3">
              <div className="h-10 w-32 bg-primary/20 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="bg-gradient-to-br from-grey-500/20 to-grey-600/20 backdrop-blur-sm border border-primary/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-4 w-20 bg-primary/30 rounded"></div>
                <div className="h-8 w-16 bg-primary/40 rounded"></div>
              </div>
              <div className="h-12 w-12 bg-primary/30 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Skeleton */}
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/30 shadow-lg shadow-primary/5 backdrop-blur-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="relative p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="h-4 w-16 bg-primary/30 rounded"></div>
              <div className="h-10 bg-background/50 border border-primary/20 rounded-lg"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-primary/30 rounded"></div>
              <div className="h-10 bg-background/50 border border-primary/20 rounded-lg"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-24 bg-primary/30 rounded"></div>
              <div className="h-10 bg-background/50 border border-primary/20 rounded-lg"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-primary/30 rounded"></div>
              <div className="h-10 bg-background/50 border border-primary/20 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/30 shadow-lg shadow-primary/5 backdrop-blur-xl">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-primary/20">
          <div className="grid grid-cols-5 gap-4">
            <div className="h-4 bg-primary/30 rounded"></div>
            <div className="h-4 bg-primary/30 rounded"></div>
            <div className="h-4 bg-primary/30 rounded"></div>
            <div className="h-4 bg-primary/30 rounded"></div>
            <div className="h-4 bg-primary/30 rounded"></div>
          </div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-primary/10">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="px-6 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-primary/20 rounded-full"></div>
                  <div className="space-y-1">
                    <div className="h-4 w-24 bg-primary/30 rounded"></div>
                    <div className="h-3 w-32 bg-primary/20 rounded"></div>
                  </div>
                </div>
                <div className="h-6 w-16 bg-primary/20 rounded-full"></div>
                <div className="h-6 w-16 bg-primary/20 rounded-full"></div>
                <div className="h-4 w-20 bg-primary/30 rounded"></div>
                <div className="flex gap-2 justify-end">
                  <div className="h-8 w-8 bg-primary/20 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-primary/20 bg-background/30">
          <div className="flex items-center justify-between">
            <div className="h-4 w-32 bg-primary/30 rounded"></div>
            <div className="flex gap-2">
              {Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-8 w-8 bg-primary/20 rounded"
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
