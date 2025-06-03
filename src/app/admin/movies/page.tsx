export default function MovieManagementPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Movie Management</h1>
        <p className="mt-2 text-muted-foreground">
          Add, edit, and manage movie listings, showtimes, and theater assignments.
        </p>
      </div>
      
      <div className="bg-card rounded-lg shadow-sm border border-border p-8">
        <div className="text-center">
          <h3 className="text-lg font-medium text-foreground mb-2">Coming Soon</h3>
          <p className="text-muted-foreground">
            Movie management functionality will be available in the next update.
          </p>
        </div>
      </div>
    </div>
  );
} 